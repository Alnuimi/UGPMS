# تحليل شامل لنظام الفريق (Team System Analysis)

## جدول المحتويات
1. [نظرة عامة](#نظرة-عامة)
2. [تحليل Domain Layer](#تحليل-domain-layer)
3. [تحليل Application Layer](#تحليل-application-layer)
4. [تحليل Infrastructure Layer](#تحليل-infrastructure-layer)
5. [تحليل API Layer](#تحليل-api-layer)
6. [تحليل Frontend](#تحليل-frontend)
7. [المشاكل الحالية والمحتملة](#المشاكل-الحالية-والمحتملة)
8. [التحسينات المقترحة](#التحسينات-المقترحة)
9. [المخططات المعمارية](#المخططات-المعمارية)

---

## نظرة عامة

نظام الفريق (Team) هو نظام إدارة فرق الطلاب لمشاريع التخرج. يتبع النظام مبادئ **Domain-Driven Design (DDD)** و **Clean Architecture** مع استخدام **CQRS** و **MediatR**.

### المكونات الرئيسية:
- **Aggregate Root**: `Team`
- **Child Entities**: `TeamMember`, `TeamJoinRequest`
- **Value Objects**: `JoinRequestType`, `RequestStatus`
- **Domain Events**: `TeamCreatedEvent`, `TeamJoinRequestCreatedEvent`, `TeamJoinRequestApprovedEvent`

---

## تحليل Domain Layer

### 1. Aggregate Root: Team

**الملف**: `src/Sila.Domain/Projects/Entities/Team.cs`

#### الخصائص (Properties)

| الخاصية | النوع | الوصف |
|---------|------|-------|
| `LeaderId` | `Guid?` | معرف القائد (nullable - الفريق قد لا يكون له قائد) |
| `ProjectId` | `Guid?` | معرف المشروع المرتبط (nullable) |
| `JoinLink` | `string` | رابط الانضمام الفريد (مثال: `TEAM-ABC123-XYZ789`) |
| `WhatsAppGroupLink` | `string?` | رابط مجموعة الواتساب (اختياري) |
| `MaxMembers` | `int` | الحد الأقصى للأعضاء (افتراضي: 4) |
| `Members` | `IReadOnlyCollection<TeamMember>` | مجموعة الأعضاء (ReadOnly) |
| `JoinRequests` | `IReadOnlyCollection<TeamJoinRequest>` | مجموعة طلبات الانضمام (ReadOnly) |

#### Domain Methods

##### `Create()`
- **الوظيفة**: إنشاء فريق فارغ (Jira-style)
- **السلوك**: 
  - لا يوجد قائد في البداية
  - يتم إنشاء رابط انضمام فريد تلقائياً
  - يتم رفع `TeamCreatedEvent`
- **الاستخدام**: `Team.Create()`

##### `GetCreatorId()`
- **الوظيفة**: الحصول على معرف المنشئ (أول عضو في الفريق)
- **المنطق**: يعتمد على `CreatedAt` من `TeamMember` (أقدم عضو)
- **الإرجاع**: `Guid?` (null إذا لم يكن هناك أعضاء)
- **المشكلة المحتملة**: قد يكون غير دقيق في حالات متزامنة

##### `CanInviteMembers(Guid studentId)`
- **الوظيفة**: التحقق من صلاحية إرسال الدعوات
- **الشروط**: 
  - المنشئ (أول عضو) يمكنه إرسال الدعوات
  - القائد يمكنه إرسال الدعوات
- **الإرجاع**: `bool`

##### `AddMember(TeamMember member)`
- **الوظيفة**: إضافة عضو جديد للفريق
- **التحقق**:
  - العضو غير موجود مسبقاً
  - الفريق لم يصل للحد الأقصى
  - إذا كان العضو هو القائد، يجب أن يكون له دور Leader
- **الاستثناءات**: 
  - `ArgumentNullException`: إذا كان member null
  - `InvalidOperationException`: إذا كان العضو موجوداً أو الفريق ممتلئ

##### `RemoveMember(Guid memberId)`
- **الوظيفة**: إزالة عضو من الفريق
- **التحقق**: 
  - العضو موجود
  - العضو ليس القائد (يجب إزالة القائد أولاً)
- **الاستثناءات**: `InvalidOperationException` إذا كان العضو غير موجود أو هو القائد

##### `AssignLeader(Guid studentId)`
- **الوظيفة**: تعيين قائد للفريق من الأعضاء الحاليين
- **التحقق**:
  - الطالب عضو في الفريق
  - إذا كان هناك قائد سابق، يتم تغيير دوره إلى Member
- **السلوك**: 
  - تحديث دور القائد الجديد إلى Leader
  - تحديث `LeaderId`

##### `RemoveLeader()`
- **الوظيفة**: إزالة القائد الحالي (تغيير دوره إلى Member)
- **التحقق**: الفريق لديه قائد
- **الاستثناءات**: `InvalidOperationException` إذا لم يكن هناك قائد

##### `AssignProject(Guid projectId)`
- **الوظيفة**: ربط مشروع تخرج بالفريق
- **التحقق**: الفريق غير مربوط بمشروع آخر
- **الاستثناءات**: `InvalidOperationException` إذا كان الفريق مربوطاً بمشروع آخر

##### `AddJoinRequest(TeamJoinRequest request)`
- **الوظيفة**: إضافة طلب انضمام للفريق
- **التحقق**:
  - الطلب ينتمي لهذا الفريق
  - الطلب غير موجود مسبقاً
  - لا يوجد طلب معلق للطالب نفسه
  - الطالب ليس عضواً في الفريق
- **Domain Events**: يرفع `TeamJoinRequestCreatedEvent`

##### `ApproveJoinRequest(Guid requestId, string? message)`
- **الوظيفة**: الموافقة على طلب انضمام وإضافة العضو للفريق
- **السلوك**:
  - تغيير حالة الطلب إلى Approved
  - إنشاء `TeamMember` جديد
  - إضافة العضو للفريق
- **Domain Events**: يرفع `TeamJoinRequestApprovedEvent`

##### `RejectJoinRequest(Guid requestId, string? message)`
- **الوظيفة**: رفض طلب انضمام
- **السلوك**: تغيير حالة الطلب إلى Rejected

#### Domain Events

##### `TeamCreatedEvent`
- **الحدث**: عند إنشاء فريق جديد
- **البيانات**: `TeamId`, `LeaderId`, `JoinLink`, `OccurredOn`

---

### 2. Child Entity: TeamMember

**الملف**: `src/Sila.Domain/Projects/Entities/TeamMember.cs`

#### الخصائص

| الخاصية | النوع | الوصف |
|---------|------|-------|
| `TeamId` | `Guid` | معرف الفريق |
| `StudentId` | `Guid` | معرف الطالب |
| `JoinRequestId` | `Guid?` | معرف طلب الانضمام المرتبط (nullable) |
| `JoinedDate` | `DateTime` | تاريخ الانضمام |
| `Role` | `TeamMemberRole` | دور العضو (Leader/Member) |

#### Domain Methods

##### `Create(Guid teamId, Guid studentId, TeamMemberRole role, Guid? joinRequestId)`
- **الوظيفة**: إنشاء عضو جديد
- **التحقق**: teamId و studentId غير فارغين

##### `UpdateRole(TeamMemberRole newRole)` (internal)
- **الوظيفة**: تحديث دور العضو
- **الاستخدام**: داخلي فقط من قبل `Team` aggregate

#### Enum: TeamMemberRole

```csharp
public enum TeamMemberRole
{
    Leader = 1,
    Member = 2
}
```

---

### 3. Child Entity: TeamJoinRequest

**الملف**: `src/Sila.Domain/Projects/Entities/TeamJoinRequest.cs`

#### الخصائص

| الخاصية | النوع | الوصف |
|---------|------|-------|
| `TeamId` | `Guid` | معرف الفريق |
| `StudentId` | `Guid` | معرف الطالب |
| `RequestType` | `JoinRequestType` | نوع الطلب (ByLink/ByInvitation) |
| `Status` | `RequestStatus` | حالة الطلب (Pending/Approved/Rejected) |
| `RequestedDate` | `DateTime` | تاريخ الطلب |
| `RespondedDate` | `DateTime?` | تاريخ الرد (nullable) |
| `ResponseMessage` | `string?` | رسالة الرد (nullable) |

#### Domain Methods

##### `Create(Guid teamId, Guid studentId, JoinRequestType requestType)`
- **الوظيفة**: إنشاء طلب انضمام جديد
- **الحالة الافتراضية**: Pending

##### `Approve(string? message)`
- **الوظيفة**: الموافقة على الطلب
- **التحقق**: الطلب في حالة Pending
- **السلوك**: تغيير الحالة إلى Approved، تحديث `RespondedDate` و `ResponseMessage`

##### `Reject(string? message)`
- **الوظيفة**: رفض الطلب
- **التحقق**: الطلب في حالة Pending
- **السلوك**: تغيير الحالة إلى Rejected، تحديث `RespondedDate` و `ResponseMessage`

---

### 4. Value Objects

#### JoinRequestType

**الملف**: `src/Sila.Domain/Projects/ValueObjects/JoinRequestType.cs`

**القيم**:
- `ByLink`: طلب انضمام عبر رابط
- `ByInvitation`: دعوة من الفريق

#### RequestStatus

**الملف**: `src/Sila.Domain/Projects/ValueObjects/RequestStatus.cs`

**القيم**:
- `Pending`: في الانتظار
- `Approved`: موافق عليه
- `Rejected`: مرفوض

---

## تحليل Application Layer

### Commands (10 Commands)

#### 1. CreateTeam

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/CreateTeam/CreateTeamCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/CreateTeam/CreateTeamCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/CreateTeam/CreateTeamCommandValidator.cs`

**الوظيفة**: إنشاء فريق جديد وإضافة المنشئ كعضو

**التحقق**:
- الطالب ليس في فريق آخر (`StudentHasTeamAsync`)

**السلوك**:
1. التحقق من أن الطالب غير موجود في فريق آخر
2. إنشاء فريق فارغ باستخدام `Team.Create()`
3. إنشاء `TeamMember` للمنشئ
4. إضافة العضو للفريق
5. حفظ التغييرات

---

#### 2. InviteMember

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/InviteMember/InviteMemberCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/InviteMember/InviteMemberCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/InviteMember/InviteMemberCommandValidator.cs`

**الوظيفة**: إرسال دعوة للانضمام إلى الفريق

**التحقق**:
- المنشئ أو القائد فقط يمكنه إرسال الدعوات (`CanInviteMembers`)
- الطالب موجود في النظام
- الطالب غير موجود في الفريق
- لا يوجد دعوة معلقة للطالب

**السلوك**:
1. جلب الفريق مع التفاصيل
2. التحقق من الصلاحيات
3. البحث عن الطالب (StudentNumber/Email/PhoneNumber)
4. إنشاء `TeamJoinRequest` بنوع `ByInvitation`
5. إضافة الطلب للفريق
6. إنشاء إشعار للطالب المدعو
7. حفظ التغييرات

---

#### 3. CreateJoinRequest

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/CreateJoinRequest/CreateJoinRequestCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/CreateJoinRequest/CreateJoinRequestCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/CreateJoinRequest/CreateJoinRequestCommandValidator.cs`

**الوظيفة**: إنشاء طلب انضمام عبر رابط الانضمام

**السلوك**:
1. جلب الفريق عبر `JoinLink`
2. التحقق من أن الطالب غير موجود في الفريق
3. إنشاء `TeamJoinRequest` بنوع `ByLink`
4. إضافة الطلب للفريق
5. حفظ التغييرات

---

#### 4. ApproveJoinRequest

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/ApproveJoinRequest/ApproveJoinRequestCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/ApproveJoinRequest/ApproveJoinRequestCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/ApproveJoinRequest/ApproveJoinRequestCommandValidator.cs`

**الوظيفة**: الموافقة على طلب انضمام وإضافة العضو للفريق

**السلوك**:
1. جلب الفريق مع التفاصيل
2. استدعاء `team.ApproveJoinRequest(requestId, message)`
3. تحديث `TeamJoinRequest` عبر repository
4. حفظ التغييرات

**ملاحظة**: تم حل مشكلة concurrency هنا باستخدام child entity operations

---

#### 5. RejectJoinRequest

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/RejectJoinRequest/RejectJoinRequestCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/RejectJoinRequest/RejectJoinRequestCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/RejectJoinRequest/RejectJoinRequestCommandValidator.cs`

**الوظيفة**: رفض طلب انضمام

**السلوك**:
1. جلب الفريق مع التفاصيل
2. استدعاء `team.RejectJoinRequest(requestId, message)`
3. تحديث `TeamJoinRequest` عبر repository
4. حفظ التغييرات

---

#### 6. AcceptInvitation

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/AcceptInvitation/AcceptInvitationCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/AcceptInvitation/AcceptInvitationCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/AcceptInvitation/AcceptInvitationCommandValidator.cs`

**الوظيفة**: قبول دعوة انضمام وإضافة العضو للفريق

**السلوك**:
1. جلب `TeamJoinRequest` (دعوة)
2. التحقق من أن الطلب هو دعوة (`ByInvitation`)
3. التحقق من أن الطالب هو صاحب الدعوة
4. استدعاء `team.ApproveJoinRequest(invitationId, null)`
5. حفظ التغييرات

---

#### 7. RejectInvitation

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/RejectInvitation/RejectInvitationCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/RejectInvitation/RejectInvitationCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/RejectInvitation/RejectInvitationCommandValidator.cs`

**الوظيفة**: رفض دعوة انضمام

**السلوك**:
1. جلب `TeamJoinRequest` (دعوة)
2. التحقق من أن الطلب هو دعوة
3. التحقق من أن الطالب هو صاحب الدعوة
4. استدعاء `team.RejectJoinRequest(invitationId, null)`
5. حفظ التغييرات

---

#### 8. LeaveTeam

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/LeaveTeam/LeaveTeamCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/LeaveTeam/LeaveTeamCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/LeaveTeam/LeaveTeamCommandValidator.cs`

**الوظيفة**: مغادرة الفريق

**السلوك**:
1. جلب الفريق مع التفاصيل
2. التحقق من أن العضو موجود
3. التحقق من أن العضو ليس القائد
4. استدعاء `team.RemoveMember(memberId)`
5. إزالة العضو عبر repository
6. حفظ التغييرات

**المشكلة المحتملة**: لا يوجد تحقق من أن المستخدم الحالي هو صاحب الطلب

---

#### 9. AssignLeader

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/AssignLeader/AssignLeaderCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/AssignLeader/AssignLeaderCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/AssignLeader/AssignLeaderCommandValidator.cs`

**الوظيفة**: تعيين قائد للفريق

**السلوك**:
1. جلب الفريق مع التفاصيل
2. استدعاء `team.AssignLeader(studentId)`
3. تحديث الأعضاء المتأثرين عبر repository
4. حفظ التغييرات

**المشكلة المحتملة**: لا يوجد تحقق من صلاحيات تعيين القائد

---

#### 10. AssignProjectToTeam

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Commands/AssignProjectToTeam/AssignProjectToTeamCommand.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/AssignProjectToTeam/AssignProjectToTeamCommandHandler.cs`
- `src/Sila.Application/Features/Projects/Teams/Commands/AssignProjectToTeam/AssignProjectToTeamCommandValidator.cs`

**الوظيفة**: ربط مشروع تخرج بالفريق

**السلوك**:
1. جلب الفريق
2. التحقق من وجود المشروع
3. استدعاء `team.AssignProject(projectId)`
4. حفظ التغييرات

---

### Queries (4 Queries)

#### 1. GetTeamById

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Queries/GetTeamById/GetTeamByIdQuery.cs`
- `src/Sila.Application/Features/Projects/Teams/Queries/GetTeamById/GetTeamByIdQueryHandler.cs`

**الوظيفة**: الحصول على معلومات الفريق بالتفاصيل الكاملة

**السلوك**:
1. جلب الفريق مع التفاصيل (`GetByIdWithDetailsAsync`)
2. جمع معرفات الطلاب (Leader, Members, JoinRequests)
3. جلب أسماء وأرقام الطلاب في استعلامات منفصلة
4. إنشاء `TeamDto` مع جميع المعلومات

---

#### 2. GetMyTeams

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Queries/GetMyTeams/GetMyTeamsQuery.cs`
- `src/Sila.Application/Features/Projects/Teams/Queries/GetMyTeams/GetMyTeamsQueryHandler.cs`

**الوظيفة**: الحصول على جميع فرق الطالب

**السلوك**:
1. جلب جميع فرق الطالب (`GetByStudentIdAsync`)
2. جمع معرفات الطلاب والمشاريع
3. جلب أسماء وأرقام الطلاب وعناوين المشاريع
4. إنشاء قائمة `TeamDto`

---

#### 3. GetTeamByJoinLink

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Queries/GetTeamByJoinLink/GetTeamByJoinLinkQuery.cs`
- `src/Sila.Application/Features/Projects/Teams/Queries/GetTeamByJoinLink/GetTeamByJoinLinkQueryHandler.cs`

**الوظيفة**: الحصول على معلومات الفريق عبر رابط الانضمام

**السلوك**: مشابه لـ `GetTeamById` لكن عبر `JoinLink`

---

#### 4. GetTeamJoinRequests

**الملفات**:
- `src/Sila.Application/Features/Projects/Teams/Queries/GetTeamJoinRequests/GetTeamJoinRequestsQuery.cs`
- `src/Sila.Application/Features/Projects/Teams/Queries/GetTeamJoinRequests/GetTeamJoinRequestsQueryHandler.cs`

**الوظيفة**: الحصول على طلبات الانضمام فقط (ByLink) وليس الدعوات

**السلوك**:
1. جلب الفريق مع التفاصيل
2. **تصفية**: فقط `RequestType == ByLink` (إخفاء الدعوات)
3. جلب أسماء وأرقام الطلاب
4. إنشاء قائمة `TeamJoinRequestDto`

**ملاحظة**: تم إصلاح هذه المشكلة - الدعوات لا تظهر في قائمة طلبات الانضمام

---

### DTOs

**الملف**: `src/Sila.Application/Features/Projects/Teams/Dtos/TeamDto.cs`

#### TeamDto
```csharp
public class TeamDto
{
    public Guid Id { get; set; }
    public Guid? LeaderId { get; set; }
    public string? LeaderName { get; set; }
    public Guid? ProjectId { get; set; }
    public string? ProjectTitle { get; set; }
    public string JoinLink { get; set; }
    public string? WhatsAppGroupLink { get; set; }
    public int MaxMembers { get; set; }
    public int CurrentMemberCount { get; set; }
    public List<TeamMemberDto> Members { get; set; }
    public List<TeamJoinRequestDto> JoinRequests { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
```

#### TeamMemberDto
```csharp
public class TeamMemberDto
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public string? StudentName { get; set; }
    public string? StudentNumber { get; set; }
    public string Role { get; set; }
    public DateTime JoinedDate { get; set; }
}
```

#### TeamJoinRequestDto
```csharp
public class TeamJoinRequestDto
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public string? StudentName { get; set; }
    public string? StudentNumber { get; set; }
    public string RequestType { get; set; }
    public string Status { get; set; }
    public DateTime RequestedDate { get; set; }
    public DateTime? RespondedDate { get; set; }
    public string? ResponseMessage { get; set; }
}
```

---

## تحليل Infrastructure Layer

### Repository: TeamRepository

**الملف**: `src/Sila.Infrastructure/Persistence/Repositories/TeamRepository.cs`

#### Aggregate Root Operations

##### `GetByIdAsync(Guid id)`
- **الوظيفة**: جلب الفريق بدون تفاصيل
- **الاستخدام**: للعمليات البسيطة

##### `GetByIdWithDetailsAsync(Guid id)`
- **الوظيفة**: جلب الفريق مع الأعضاء وطلبات الانضمام
- **الاستخدام**: للعمليات التي تحتاج تفاصيل كاملة
- **Eager Loading**: `Include(t => t.Members).Include(t => t.JoinRequests)`

##### `GetByJoinLinkAsync(string joinLink)`
- **الوظيفة**: جلب الفريق عبر رابط الانضمام
- **Eager Loading**: يشمل Members و JoinRequests

##### `GetByStudentIdAsync(Guid studentId)`
- **الوظيفة**: جلب جميع فرق الطالب
- **الاستعلام**: `Where(t => t.Members.Any(m => m.StudentId == studentId))`

##### `StudentHasTeamAsync(Guid studentId)`
- **الوظيفة**: التحقق من وجود الطالب في فريق
- **الاستخدام**: للتحقق قبل إنشاء فريق جديد

##### `Update(Team team)`
- **الوظيفة**: تحديث الفريق
- **السلوك**: 
  - إذا كان الفريق غير متتبع، يتم إرفاقه
  - إذا كان متتبعاً، EF Core يكتشف التغييرات تلقائياً
- **ملاحظة**: لا يتم استدعاء `Update()` تلقائياً لتجنب مشاكل concurrency

#### Child Entity Operations

##### TeamJoinRequest Operations
- `GetJoinRequestByIdAsync`: جلب طلب انضمام
- `AddJoinRequestAsync`: إضافة طلب جديد
- `UpdateJoinRequest`: تحديث طلب (يضع الحالة Modified)
- `RemoveJoinRequest`: إزالة طلب

##### TeamMember Operations
- `GetMemberByIdAsync`: جلب عضو
- `AddMemberAsync`: إضافة عضو جديد
- `UpdateMember`: تحديث عضو (يضع الحالة Modified)
- `RemoveMember`: إزالة عضو

**ملاحظة**: تم إضافة هذه العمليات لحل مشكلة concurrency مع child entities

---

### EF Core Configuration

**الملف**: `src/Sila.Infrastructure/Persistence/Configurations/Projects/TeamConfiguration.cs`

#### الإعدادات:
- **الجدول**: `Teams`
- **المفاتيح**: `Id` (Primary Key)
- **الفهارس**: 
  - `JoinLink` (Unique)
  - `LeaderId`
- **العلاقات**:
  - `HasMany(t => t.Members)` → `TeamMembers` (Cascade Delete)
  - `HasMany(t => t.JoinRequests)` → `TeamJoinRequests` (Cascade Delete)

---

## تحليل API Layer

### Controller: TeamsController

**الملف**: `src/Sila.Api/Controllers/TeamsController.cs`

#### Endpoints (14 endpoints)

##### GET Endpoints

1. **`GET /api/teams/{id}`**
   - **الوظيفة**: الحصول على الفريق
   - **Authorization**: غير مطلوب
   - **Response**: `TeamDto`

2. **`GET /api/teams/join/{joinLink}`**
   - **الوظيفة**: الحصول على الفريق عبر رابط
   - **Authorization**: غير مطلوب
   - **Response**: `TeamDto`

3. **`GET /api/teams/my`**
   - **الوظيفة**: الحصول على فرق المستخدم الحالي
   - **Authorization**: مطلوب (`[Authorize]`)
   - **JWT**: يستخرج `StudentId` من Token
   - **Response**: `List<TeamDto>`

4. **`GET /api/teams/{id}/join-requests`**
   - **الوظيفة**: الحصول على طلبات الانضمام
   - **Authorization**: غير مطلوب
   - **Response**: `List<TeamJoinRequestDto>`
   - **ملاحظة**: يعرض فقط `ByLink` (ليس الدعوات)

##### POST Endpoints

5. **`POST /api/teams`**
   - **الوظيفة**: إنشاء فريق جديد
   - **Authorization**: مطلوب (`[Authorize]`)
   - **JWT**: يستخرج `StudentId` من Token
   - **Request Body**: `CreateTeamCommand`
   - **Response**: `201 Created` مع `TeamId`

6. **`POST /api/teams/{id}/invite`**
   - **الوظيفة**: إرسال دعوة
   - **Authorization**: مطلوب (`[Authorize]`)
   - **JWT**: يستخرج `StudentId` من Token ويضعه في `InvitedByStudentId`
   - **Request Body**: `InviteMemberCommand`
   - **Response**: `204 No Content`

7. **`POST /api/teams/{id}/join-request`**
   - **الوظيفة**: إنشاء طلب انضمام
   - **Authorization**: مطلوب (`[Authorize]`)
   - **JWT**: يستخرج `StudentId` من Token
   - **Request Body**: `CreateJoinRequestCommand`
   - **Response**: `201 Created` مع `RequestId`

8. **`POST /api/teams/invitations/{invitationId}/accept`**
   - **الوظيفة**: قبول دعوة
   - **Authorization**: مطلوب (`[Authorize]`)
   - **JWT**: يستخرج `StudentId` من Token
   - **Request Body**: `AcceptInvitationCommand`
   - **Response**: `204 No Content`

9. **`POST /api/teams/invitations/{invitationId}/reject`**
   - **الوظيفة**: رفض دعوة
   - **Authorization**: غير مطلوب
   - **Request Body**: `RejectInvitationCommand`
   - **Response**: `204 No Content`

##### PUT Endpoints

10. **`PUT /api/teams/{id}/assign-leader`**
    - **الوظيفة**: تعيين قائد
    - **Authorization**: مطلوب (`[Authorize]`)
    - **Request Body**: `AssignLeaderCommand`
    - **Response**: `204 No Content`

11. **`PUT /api/teams/{id}/join-requests/{requestId}/approve`**
    - **الوظيفة**: الموافقة على طلب
    - **Authorization**: مطلوب (`[Authorize]`)
    - **Request Body**: `ApproveJoinRequestCommand`
    - **Response**: `204 No Content`

12. **`PUT /api/teams/{id}/join-requests/{requestId}/reject`**
    - **الوظيفة**: رفض طلب
    - **Authorization**: مطلوب (`[Authorize]`)
    - **Request Body**: `RejectJoinRequestCommand`
    - **Response**: `204 No Content`

13. **`PUT /api/teams/{id}/assign-project`**
    - **الوظيفة**: ربط مشروع
    - **Authorization**: غير مطلوب
    - **Request Body**: `AssignProjectToTeamCommand`
    - **Response**: `204 No Content`

##### DELETE Endpoints

14. **`DELETE /api/teams/{id}/members/{memberId}`**
    - **الوظيفة**: مغادرة الفريق
    - **Authorization**: غير مطلوب
    - **Request Body**: `LeaveTeamCommand`
    - **Response**: `204 No Content`

---

## تحليل Frontend

### Types

**الملف**: `frontend/src/types/team.ts`

- `TeamDto`: واجهة TypeScript للفريق
- `TeamMemberDto`: واجهة TypeScript للعضو
- `TeamJoinRequestDto`: واجهة TypeScript لطلب الانضمام

### Services

**الملف**: `frontend/src/services/teamsService.ts`

- دوال API للتعامل مع جميع endpoints
- استخدام `axios` أو `fetch` للاتصال بالـ API

### Pages

- **`TeamsPage.tsx`**: صفحة عرض جميع الفرق
- **`TeamDetailsPage.tsx`**: صفحة تفاصيل الفريق
- **`JoinTeamPage.tsx`**: صفحة الانضمام عبر رابط

### Modals

- **`InviteMemberModal.tsx`**: نافذة دعوة عضو جديد
- **`AssignLeaderModal.tsx`**: نافذة تعيين قائد

---

## المشاكل الحالية والمحتملة

### ✅ مشاكل تم حلها

1. **Concurrency Issue في ApproveJoinRequest**
   - **المشكلة**: `DbUpdateConcurrencyException` عند الموافقة على طلبات الانضمام
   - **الحل**: استخدام child entity operations منفصلة بدلاً من `Update(aggregateRoot)`

2. **اسم المرسل في الإشعار**
   - **المشكلة**: اسم المرسل غير صحيح في إشعار الدعوة
   - **الحل**: استخدام `InvitedByStudentId` من Command وجلب اسم المرسل الصحيح

3. **الدعوات تظهر كطلبات انضمام**
   - **المشكلة**: الدعوات (`ByInvitation`) تظهر في قائمة طلبات الانضمام
   - **الحل**: تصفية `GetTeamJoinRequests` لعرض فقط `ByLink`

4. **Authorization لإرسال الدعوات**
   - **المشكلة**: أي عضو يمكنه إرسال دعوات
   - **الحل**: إضافة `CanInviteMembers()` للتحقق من أن المنشئ أو القائد فقط يمكنه إرسال الدعوات

---

### ⚠️ مشاكل محتملة

1. **GetCreatorId() غير دقيق**
   - **المشكلة**: يعتمد على `CreatedAt` من `TeamMember`، قد يكون غير دقيق في حالات متزامنة
   - **الحل المقترح**: إضافة `CreatorId` كخاصية مباشرة في `Team`

2. **LeaveTeam بدون تحقق من Authorization**
   - **المشكلة**: لا يوجد تحقق من أن المستخدم الحالي هو صاحب الطلب
   - **الحل المقترح**: إضافة تحقق من `StudentId` في JWT token

3. **AssignLeader بدون تحقق من الصلاحيات**
   - **المشكلة**: لا يوجد تحقق من صلاحيات تعيين القائد
   - **الحل المقترح**: السماح فقط للمنشئ أو القائد الحالي بتعيين قائد جديد

4. **Domain Events المفقودة**
   - **المشكلة**: بعض الأحداث لا يتم نشرها (مثل `TeamMemberInvitedEvent`)
   - **الحل المقترح**: إضافة Domain Events لجميع العمليات المهمة

5. **Notifications غير مكتملة**
   - **المشكلة**: لا يتم إرسال إشعارات لجميع الحالات (مثل رفض طلب، مغادرة فريق)
   - **الحل المقترح**: إضافة إشعارات لجميع العمليات المهمة

---

## التحسينات المقترحة

### Domain Layer

1. **إضافة `CreatorId` كخاصية مباشرة**
   ```csharp
   public Guid? CreatorId { get; private set; }
   ```
   - تحديث `Create()` لتعيين `CreatorId` عند إضافة أول عضو
   - إزالة `GetCreatorId()` أو جعله deprecated

2. **إضافة Domain Events المفقودة**
   - `TeamMemberAddedEvent`: عند إضافة عضو
   - `TeamMemberRemovedEvent`: عند إزالة عضو
   - `TeamLeaderAssignedEvent`: عند تعيين قائد
   - `TeamLeaderRemovedEvent`: عند إزالة قائد
   - `TeamProjectAssignedEvent`: عند ربط مشروع

3. **تحسين Validation Rules**
   - إضافة validation أقوى في Domain Methods
   - إضافة business rules للحد الأقصى للأعضاء حسب نوع المشروع

---

### Application Layer

1. **إضافة Authorization Policies**
   - إنشاء Policies لكل command
   - استخدام `[Authorize(Policy = "CanManageTeam")]` في Controllers

2. **إضافة Notifications لجميع العمليات**
   - إشعار عند رفض طلب انضمام
   - إشعار عند مغادرة عضو
   - إشعار عند تعيين قائد جديد
   - إشعار عند ربط مشروع

3. **تحسين معالجة الأخطاء**
   - رسائل خطأ أكثر وضوحاً
   - استخدام Error Codes بشكل متسق

---

### Infrastructure Layer

1. **إضافة Caching**
   - Cache للاستعلامات المتكررة (`GetTeamById`, `GetMyTeams`)
   - استخدام Redis أو Memory Cache

2. **تحسين Performance**
   - تحسين الاستعلامات المعقدة
   - إضافة pagination للقوائم الكبيرة

---

### API Layer

1. **إضافة Rate Limiting**
   - حماية من spam requests
   - استخدام `AspNetCoreRateLimit`

2. **إضافة Logging شامل**
   - تسجيل جميع العمليات المهمة
   - استخدام structured logging

3. **تحسين Error Responses**
   - تنسيق موحد للأخطاء
   - إضافة error codes و messages واضحة

---

### Frontend

1. **إضافة Real-time Updates**
   - استخدام SignalR للتحديثات الفورية
   - تحديث تلقائي عند تغيير حالة الطلبات

2. **تحسين UX/UI**
   - إضافة loading states
   - تحسين error handling في UI
   - إضافة confirmations للعمليات الحساسة

3. **إضافة Client-side Validation**
   - استخدام FluentValidation أو Yup
   - تحقق فوري من صحة البيانات

---

## المخططات المعمارية

### Domain Model Diagram

```mermaid
classDiagram
    class Team {
        -Guid? LeaderId
        -Guid? ProjectId
        -string JoinLink
        -string? WhatsAppGroupLink
        -int MaxMembers
        +GetCreatorId() Guid?
        +CanInviteMembers(Guid) bool
        +AddMember(TeamMember)
        +RemoveMember(Guid)
        +AssignLeader(Guid)
        +RemoveLeader()
        +AddJoinRequest(TeamJoinRequest)
        +ApproveJoinRequest(Guid, string?)
        +RejectJoinRequest(Guid, string?)
    }
    
    class TeamMember {
        -Guid TeamId
        -Guid StudentId
        -Guid? JoinRequestId
        -DateTime JoinedDate
        -TeamMemberRole Role
        +Create(Guid, Guid, TeamMemberRole) TeamMember
        -UpdateRole(TeamMemberRole)
    }
    
    class TeamJoinRequest {
        -Guid TeamId
        -Guid StudentId
        -JoinRequestType RequestType
        -RequestStatus Status
        -DateTime RequestedDate
        -DateTime? RespondedDate
        -string? ResponseMessage
        +Approve(string?)
        +Reject(string?)
    }
    
    class JoinRequestType {
        +ByLink
        +ByInvitation
    }
    
    class RequestStatus {
        +Pending
        +Approved
        +Rejected
    }
    
    Team "1" *-- "many" TeamMember : contains
    Team "1" *-- "many" TeamJoinRequest : contains
    TeamJoinRequest --> JoinRequestType : uses
    TeamJoinRequest --> RequestStatus : uses
    TeamMember --> TeamMemberRole : uses
```

---

### Sequence Diagram: إنشاء فريق وطلب انضمام

```mermaid
sequenceDiagram
    participant Student as Student (Client)
    participant API as TeamsController
    participant Handler as CreateTeamCommandHandler
    participant TeamRepo as TeamRepository
    participant Team as Team Aggregate
    participant DB as Database
    
    Student->>API: POST /api/teams
    API->>Handler: CreateTeamCommand
    Handler->>TeamRepo: StudentHasTeamAsync()
    TeamRepo->>DB: Check if student has team
    DB-->>TeamRepo: false
    TeamRepo-->>Handler: false
    Handler->>Team: Create()
    Team-->>Handler: new Team
    Handler->>TeamMember: Create(teamId, studentId, Member)
    TeamMember-->>Handler: new TeamMember
    Handler->>Team: AddMember(member)
    Team-->>Handler: OK
    Handler->>TeamRepo: AddAsync(team)
    TeamRepo->>DB: Save team
    DB-->>TeamRepo: Success
    TeamRepo-->>Handler: Success
    Handler-->>API: Result<Guid>
    API-->>Student: 201 Created
```

---

### Sequence Diagram: إرسال دعوة وقبولها

```mermaid
sequenceDiagram
    participant Leader as Team Leader
    participant Invited as Invited Student
    participant API as TeamsController
    participant InviteHandler as InviteMemberCommandHandler
    participant AcceptHandler as AcceptInvitationCommandHandler
    participant TeamRepo as TeamRepository
    participant Team as Team Aggregate
    participant Notification as NotificationService
    
    Leader->>API: POST /api/teams/{id}/invite
    API->>InviteHandler: InviteMemberCommand
    InviteHandler->>TeamRepo: GetByIdWithDetailsAsync()
    TeamRepo-->>InviteHandler: Team
    InviteHandler->>Team: CanInviteMembers(leaderId)
    Team-->>InviteHandler: true
    InviteHandler->>TeamJoinRequest: Create(teamId, studentId, ByInvitation)
    TeamJoinRequest-->>InviteHandler: new JoinRequest
    InviteHandler->>Team: AddJoinRequest(request)
    Team-->>InviteHandler: OK
    InviteHandler->>TeamRepo: AddJoinRequestAsync(request)
    InviteHandler->>Notification: Create notification
    Notification-->>Invited: Send notification
    InviteHandler-->>API: Success
    API-->>Leader: 204 No Content
    
    Invited->>API: POST /api/teams/invitations/{id}/accept
    API->>AcceptHandler: AcceptInvitationCommand
    AcceptHandler->>TeamRepo: GetJoinRequestByIdAsync()
    TeamRepo-->>AcceptHandler: JoinRequest
    AcceptHandler->>TeamRepo: GetByIdWithDetailsAsync()
    TeamRepo-->>AcceptHandler: Team
    AcceptHandler->>Team: ApproveJoinRequest(invitationId)
    Team->>TeamJoinRequest: Approve()
    Team->>TeamMember: Create(teamId, studentId, Member)
    Team->>Team: AddMember(member)
    Team-->>AcceptHandler: OK
    AcceptHandler->>TeamRepo: UpdateJoinRequest()
    AcceptHandler->>TeamRepo: AddMemberAsync()
    AcceptHandler-->>API: Success
    API-->>Invited: 204 No Content
```

---

### ER Diagram

```mermaid
erDiagram
    Teams ||--o{ TeamMembers : has
    Teams ||--o{ TeamJoinRequests : has
    Teams }o--|| GraduationProjects : assigned_to
    
    Teams {
        Guid Id PK
        Guid? LeaderId
        Guid? ProjectId
        string JoinLink UK
        string WhatsAppGroupLink
        int MaxMembers
        DateTime CreatedAt
        DateTime UpdatedAt
    }
    
    TeamMembers {
        Guid Id PK
        Guid TeamId FK
        Guid StudentId FK
        Guid JoinRequestId FK
        DateTime JoinedDate
        int Role
        DateTime CreatedAt
        DateTime UpdatedAt
    }
    
    TeamJoinRequests {
        Guid Id PK
        Guid TeamId FK
        Guid StudentId FK
        string RequestType
        string Status
        DateTime RequestedDate
        DateTime RespondedDate
        string ResponseMessage
        DateTime CreatedAt
        DateTime UpdatedAt
    }
    
    GraduationProjects {
        Guid Id PK
        string Title
    }
```

---

## الخلاصة

نظام الفريق (Team) هو نظام متكامل يتبع أفضل الممارسات في Domain-Driven Design و Clean Architecture. تم حل معظم المشاكل الحرجة، لكن هناك مجال للتحسين في:

1. **Authorization**: إضافة policies أقوى
2. **Domain Events**: إضافة events لجميع العمليات المهمة
3. **Notifications**: إكمال نظام الإشعارات
4. **Performance**: إضافة caching وتحسين الاستعلامات
5. **Documentation**: توثيق API باستخدام Swagger

---

**تاريخ الإنشاء**: 2024-12-19  
**آخر تحديث**: 2024-12-19

