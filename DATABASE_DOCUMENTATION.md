# توثيق قاعدة بيانات نظام إدارة مشاريع التخرج (Sila)

## 📋 الفهرس
1. [مخطط ERD](#مخطط-erd)
2. [شرح الجداول](#شرح-الجداول)
3. [شرح العلاقات](#شرح-العلاقات)

---

## 🗺️ مخطط ERD

### مخطط Mermaid ERD

```mermaid
erDiagram
    %% Academic Module
    Colleges ||--o{ Departments : "has"
    Departments ||--o{ Students : "has"
    Departments ||--o{ UniversityStaff : "has"
    
    %% Identity Module
    Users ||--o| Students : "references (optional)"
    Users ||--o| UniversityStaff : "references (optional)"
    Users ||--o{ UserRoles : "has"
    Users ||--o{ UserPermissions : "has"
    Users ||--o{ RefreshTokens : "has"
    Users ||--o{ Notifications : "receives"
    Users ||--o{ AuditLogs : "performs"
    Roles ||--o{ UserRoles : "assigned_to"
    Roles ||--o{ RolePermissions : "has"
    Permissions ||--o{ RolePermissions : "in_role"
    Permissions ||--o{ UserPermissions : "assigned_to"
    
    %% Projects Module
    GraduationProjects ||--o{ Supervisors : "has"
    GraduationProjects ||--o{ DiscussionCommittees : "has"
    GraduationProjects ||--o{ Deliverables : "has"
    GraduationProjects }o--o| Teams : "assigned_to (optional)"
    GraduationProjects }o--o| ProjectProposals : "created_from (optional)"
    Teams ||--o{ TeamMembers : "has"
    Teams ||--o{ TeamJoinRequests : "has"
    Deliverables ||--o{ DeliverableEvaluations : "has"
    DiscussionCommittees }o--o| Rooms : "scheduled_in (optional)"
    
    %% Table Definitions
    Colleges {
        Guid Id PK
        string Name
        string Code UK
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Departments {
        Guid Id PK
        Guid CollegeId FK
        Guid HeadId FK "nullable"
        string Name
        string Code UK
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Students {
        Guid Id PK
        Guid DepartmentId FK
        string StudentNumber UK
        string Name
        string Email UK
        string PhoneNumber "nullable"
        DateTimeOffset EnrollmentDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    UniversityStaff {
        Guid Id PK
        Guid DepartmentId FK
        string StaffNumber UK
        string Name
        string Email UK
        string AcademicRank
        bool IsHead
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Users {
        Guid Id PK
        Guid StudentId FK "nullable, unique"
        Guid StaffId FK "nullable, unique"
        string Username UK
        string Email UK
        string PhoneNumber "nullable"
        string PasswordHash
        string UserType
        string PreferredVerificationMethod
        bool IsActive
        bool IsEmailVerified
        bool IsWhatsAppVerified
        bool IsLocked
        int FailedLoginAttempts
        DateTimeOffset LastLoginDate "nullable"
        DateTimeOffset LockedUntil "nullable"
        string EmailVerificationToken "nullable"
        DateTimeOffset EmailVerificationTokenExpiry "nullable"
        string WhatsAppVerificationCode "nullable"
        DateTimeOffset WhatsAppVerificationCodeExpiry "nullable"
        string PasswordResetToken "nullable"
        DateTimeOffset PasswordResetTokenExpiry "nullable"
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Roles {
        Guid Id PK
        string Name UK
        string Description
        bool IsSystemRole
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Permissions {
        Guid Id PK
        string Name UK
        string Description
        string Category
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    UserRoles {
        Guid Id PK
        Guid UserId FK
        Guid RoleId FK
        DateTimeOffset AssignedDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    RolePermissions {
        Guid Id PK
        Guid RoleId FK
        Guid PermissionId FK
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    UserPermissions {
        Guid Id PK
        Guid UserId FK
        Guid PermissionId FK
        DateTimeOffset AssignedDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    RefreshTokens {
        Guid Id PK
        Guid UserId FK
        string Token UK
        DateTimeOffset ExpiryDate
        bool IsRevoked
        DateTimeOffset RevokedDate "nullable"
        string ReplacedByToken "nullable"
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    AuditLogs {
        Guid Id PK
        Guid UserId FK
        string UserName
        string Action
        string TargetType
        Guid TargetId "nullable"
        string TargetName
        string BeforeState "nullable"
        string AfterState "nullable"
        string IpAddress "nullable"
        DateTimeOffset Timestamp
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Notifications {
        Guid Id PK
        Guid UserId FK
        string UserType
        string Title
        string Message
        string Type
        bool IsRead
        Guid RelatedEntityId "nullable"
        string RelatedEntityType "nullable"
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    OutboxMessages {
        Guid Id PK
        string Type
        string Content
        DateTime OccurredOn
        DateTime ProcessedOn "nullable"
        string Error "nullable"
    }
    
    GraduationProjects {
        Guid Id PK
        Guid TeamId FK "nullable"
        Guid StudentId FK "nullable"
        Guid ProjectProposalId FK "nullable"
        string Title
        string Description
        string Status
        DateTimeOffset CreatedDate
        DateTimeOffset StartedDate "nullable"
        DateTimeOffset SubmissionDate "nullable"
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Teams {
        Guid Id PK
        Guid CreatorId FK "nullable"
        Guid LeaderId FK "nullable"
        Guid ProjectId FK "nullable"
        string JoinLink UK
        string WhatsAppGroupLink "nullable"
        int MaxMembers
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    TeamMembers {
        Guid Id PK
        Guid TeamId FK
        Guid StudentId FK
        Guid JoinRequestId FK "nullable"
        int Role
        DateTimeOffset JoinedDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    TeamJoinRequests {
        Guid Id PK
        Guid TeamId FK
        Guid StudentId FK
        string RequestType
        string Status
        DateTimeOffset RequestedDate
        DateTimeOffset RespondedDate "nullable"
        string ResponseMessage "nullable"
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    ProjectProposals {
        Guid Id PK
        Guid ProposedBy FK "nullable"
        Guid ProposedByStaff FK "nullable"
        Guid AssignedTeamId FK "nullable"
        string Title
        string Description
        string ProposalType
        string Status
        DateTimeOffset CreatedDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Supervisors {
        Guid Id PK
        Guid ProjectId FK
        Guid StaffId FK
        int Role
        DateTimeOffset AssignedDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    DiscussionCommittees {
        Guid Id PK
        Guid ProjectId FK
        Guid ChairpersonId FK
        Guid RoomId FK "nullable"
        Guid ProposedBy FK "nullable"
        Guid ApprovedBy FK "nullable"
        Guid ChangedBy FK "nullable"
        string MemberIds
        string Status
        DateTimeOffset ScheduledDate "nullable"
        DateTimeOffset ApprovedAt "nullable"
        DateTimeOffset ChangedAt "nullable"
        string CancellationReason "nullable"
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Rooms {
        Guid Id PK
        string Name
        string Location "nullable"
        int Capacity
        TimeSpan AvailableFrom "nullable"
        TimeSpan AvailableTo "nullable"
        bool IsActive
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    Deliverables {
        Guid Id PK
        Guid ProjectId FK
        string Title
        string Description
        string Type
        string FileLink
        DateTimeOffset SubmittedDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
    
    DeliverableEvaluations {
        Guid Id PK
        Guid DeliverableId FK
        Guid EvaluatedBy FK
        string Status
        decimal Score "nullable, precision(5,2)"
        string Comments "nullable"
        DateTimeOffset EvaluationDate
        DateTimeOffset CreatedAt
        DateTimeOffset UpdatedAt
    }
```

---

## 📊 شرح الجداول

### 1. جداول الوحدة الأكاديمية (Academic Module)

#### 1.1 Colleges (الكليات)
- **النوع**: Core Table (Lookup Table)
- **الغرض**: تخزين معلومات الكليات في الجامعة
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للكلية
  - `Name`: اسم الكلية
  - `Code` (UK): رمز الكلية (فريد)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: جدول مرجعي للكليات، يحتوي على علاقة One-to-Many مع Departments

#### 1.2 Departments (الأقسام)
- **النوع**: Core Table (Lookup Table)
- **الغرض**: تخزين معلومات الأقسام الأكاديمية التابعة للكليات
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للقسم
  - `CollegeId` (FK): معرف الكلية التابع لها
  - `HeadId` (FK, nullable): معرف رئيس القسم (من UniversityStaff)
  - `Name`: اسم القسم
  - `Code` (UK): رمز القسم (فريد)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول مرجعي للأقسام
  - يحتوي على علاقة Many-to-One مع Colleges
  - يحتوي على علاقة One-to-Many مع Students و UniversityStaff

#### 1.3 Students (الطلاب)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات الطلاب المسجلين في النظام
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للطالب
  - `DepartmentId` (FK): معرف القسم التابع له
  - `StudentNumber` (UK): رقم الطالب الجامعي (فريد)
  - `Name`: اسم الطالب
  - `Email` (UK): البريد الإلكتروني (فريد)
  - `PhoneNumber`: رقم الهاتف (اختياري)
  - `EnrollmentDate`: تاريخ التسجيل
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول أساسي في النظام
  - يمكن ربطه بـ Users من خلال StudentId
  - يحتوي على علاقة Many-to-One مع Departments

#### 1.4 UniversityStaff (أعضاء هيئة التدريس)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات أعضاء هيئة التدريس والموظفين الأكاديميين
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للعضو
  - `DepartmentId` (FK): معرف القسم التابع له
  - `StaffNumber` (UK): الرقم الوظيفي (فريد)
  - `Name`: الاسم
  - `Email` (UK): البريد الإلكتروني (فريد)
  - `AcademicRank`: الرتبة الأكاديمية (Value Object)
  - `IsHead`: هل هو رئيس قسم (افتراضي: false)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول أساسي في النظام
  - يمكن ربطه بـ Users من خلال StaffId
  - يحتوي على علاقة Many-to-One مع Departments
  - يمكن أن يكون رئيس قسم (IsHead = true)

---

### 2. جداول الوحدة الهوية (Identity Module)

#### 2.1 Users (المستخدمون)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات المستخدمين في النظام (طلاب، أعضاء هيئة تدريس، إداريين)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للمستخدم
  - `StudentId` (FK, nullable, unique): معرف الطالب المرتبط (إن وجد)
  - `StaffId` (FK, nullable, unique): معرف عضو هيئة التدريس المرتبط (إن وجد)
  - `Username` (UK): اسم المستخدم (فريد)
  - `Email` (UK): البريد الإلكتروني (فريد)
  - `PhoneNumber`: رقم الهاتف (اختياري)
  - `PasswordHash`: كلمة المرور المشفرة
  - `UserType`: نوع المستخدم (Value Object: Student, Staff, Admin)
  - `PreferredVerificationMethod`: طريقة التحقق المفضلة (Value Object)
  - `IsActive`: هل الحساب نشط
  - `IsEmailVerified`: هل البريد الإلكتروني مفعّل
  - `IsWhatsAppVerified`: هل واتساب مفعّل
  - `IsLocked`: هل الحساب مقفل
  - `FailedLoginAttempts`: عدد محاولات تسجيل الدخول الفاشلة
  - `LastLoginDate`: تاريخ آخر تسجيل دخول
  - `LockedUntil`: تاريخ انتهاء القفل
  - حقول التحقق وإعادة تعيين كلمة المرور
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول مركزي في النظام
  - يحتوي على علاقات One-to-One اختيارية مع Students و UniversityStaff
  - يحتوي على علاقات One-to-Many مع UserRoles, UserPermissions, RefreshTokens, Notifications, AuditLogs

#### 2.2 Roles (الأدوار)
- **النوع**: Lookup Table
- **الغرض**: تخزين الأدوار في النظام (مثل: Admin, Student, Supervisor, etc.)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للدور
  - `Name` (UK): اسم الدور (فريد)
  - `Description`: وصف الدور
  - `IsSystemRole`: هل هو دور نظامي (لا يمكن حذفه)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول مرجعي للأدوار
  - يحتوي على علاقة Many-to-Many مع Permissions عبر RolePermissions
  - يحتوي على علاقة Many-to-Many مع Users عبر UserRoles

#### 2.3 Permissions (الصلاحيات)
- **النوع**: Lookup Table
- **الغرض**: تخزين الصلاحيات المتاحة في النظام
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للصلاحية
  - `Name` (UK): اسم الصلاحية (فريد)
  - `Description`: وصف الصلاحية
  - `Category`: فئة الصلاحية
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول مرجعي للصلاحيات
  - يحتوي على علاقة Many-to-Many مع Roles عبر RolePermissions
  - يحتوي على علاقة Many-to-Many مع Users عبر UserPermissions

#### 2.4 UserRoles (أدوار المستخدمين)
- **النوع**: Join Table (Owned Entity)
- **الغرض**: ربط المستخدمين بالأدوار (Many-to-Many)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للسجل
  - `UserId` (FK): معرف المستخدم
  - `RoleId` (FK): معرف الدور
  - `AssignedDate`: تاريخ التعيين
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول ربط Many-to-Many بين Users و Roles
  - Owned Entity (مملوك من قبل User)
  - يحتوي على Unique Index على (UserId, RoleId)

#### 2.5 RolePermissions (صلاحيات الأدوار)
- **النوع**: Join Table
- **الغرض**: ربط الأدوار بالصلاحيات (Many-to-Many)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للسجل
  - `RoleId` (FK): معرف الدور
  - `PermissionId` (FK): معرف الصلاحية
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول ربط Many-to-Many بين Roles و Permissions
  - يحتوي على Unique Index على (RoleId, PermissionId)
  - DeleteBehavior: Cascade (عند حذف الدور، تُحذف صلاحياته)

#### 2.6 UserPermissions (صلاحيات المستخدمين)
- **النوع**: Join Table
- **الغرض**: ربط المستخدمين بالصلاحيات مباشرة (Many-to-Many)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للسجل
  - `UserId` (FK): معرف المستخدم
  - `PermissionId` (FK): معرف الصلاحية
  - `AssignedDate`: تاريخ التعيين
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول ربط Many-to-Many بين Users و Permissions
  - يسمح بمنح صلاحيات مباشرة للمستخدمين بغض النظر عن أدوارهم
  - يحتوي على Unique Index على (UserId, PermissionId)
  - DeleteBehavior: Cascade (عند حذف المستخدم، تُحذف صلاحياته)

#### 2.7 RefreshTokens (رموز التحديث)
- **النوع**: Core Table
- **الغرض**: تخزين رموز تحديث JWT للمستخدمين
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للرمز
  - `UserId` (FK): معرف المستخدم
  - `Token` (UK): رمز التحديث (فريد)
  - `ExpiryDate`: تاريخ انتهاء الصلاحية
  - `IsRevoked`: هل الرمز ملغى
  - `RevokedDate`: تاريخ الإلغاء (إن وجد)
  - `ReplacedByToken`: الرمز البديل (إن وجد)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة جلسات المستخدمين
  - DeleteBehavior: Cascade (عند حذف المستخدم، تُحذف رموزه)

#### 2.8 AuditLogs (سجلات التدقيق)
- **النوع**: Core Table (Audit Table)
- **الغرض**: تسجيل جميع العمليات المهمة التي يقوم بها المستخدمون في النظام
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للسجل
  - `UserId` (FK): معرف المستخدم الذي قام بالعملية
  - `UserName`: اسم المستخدم
  - `Action`: نوع العملية (Create, Update, Delete, etc.)
  - `TargetType`: نوع الكيان المستهدف
  - `TargetId`: معرف الكيان المستهدف (nullable)
  - `TargetName`: اسم الكيان المستهدف
  - `BeforeState`: الحالة قبل التعديل (JSON, nullable)
  - `AfterState`: الحالة بعد التعديل (JSON, nullable)
  - `IpAddress`: عنوان IP (nullable)
  - `Timestamp`: وقت العملية
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول للتدقيق والأمان
  - يحتوي على Indexes على Action, Timestamp, UserId, (TargetType, TargetId)

---

### 3. جداول الوحدة المشتركة (Common Module)

#### 3.1 Notifications (الإشعارات)
- **النوع**: Core Table
- **الغرض**: تخزين الإشعارات المرسلة للمستخدمين
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للإشعار
  - `UserId` (FK): معرف المستخدم المستقبل
  - `UserType`: نوع المستخدم (Value Object)
  - `Title`: عنوان الإشعار
  - `Message`: محتوى الإشعار
  - `Type`: نوع الإشعار (Value Object)
  - `IsRead`: هل تم قراءة الإشعار (افتراضي: false)
  - `RelatedEntityId`: معرف الكيان المرتبط (nullable)
  - `RelatedEntityType`: نوع الكيان المرتبط (nullable)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة الإشعارات
  - يحتوي على Index على (UserId, IsRead) و CreatedAt

#### 3.2 OutboxMessages (رسائل Outbox)
- **النوع**: Core Table (Pattern Table)
- **الغرض**: تخزين أحداث الدومين (Domain Events) لضمان نشرها بعد نجاح المعاملة (Outbox Pattern)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للرسالة
  - `Type`: نوع الحدث (Assembly Qualified Name)
  - `Content`: محتوى الحدث (JSON)
  - `OccurredOn`: وقت حدوث الحدث (DateTime)
  - `ProcessedOn`: وقت معالجة الحدث (nullable, DateTime)
  - `Error`: رسالة الخطأ (إن وجدت, nullable)
- **الملاحظات**: 
  - جدول لتنفيذ Outbox Pattern
  - يحتوي على Index على ProcessedOn (مع فلتر NULL) و OccurredOn
  - يستخدم DateTime بدلاً من DateTimeOffset (ملاحظة: قد يكون هذا غير متسق)

---

### 4. جداول وحدة المشاريع (Projects Module)

#### 4.1 GraduationProjects (مشاريع التخرج)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات مشاريع التخرج
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للمشروع
  - `TeamId` (FK, nullable): معرف الفريق المسؤول (إن وجد)
  - `StudentId` (FK, nullable): معرف الطالب (إن كان مشروع فردي)
  - `ProjectProposalId` (FK, nullable): معرف الاقتراح الذي نشأ منه المشروع
  - `Title`: عنوان المشروع (Value Object)
  - `Description`: وصف المشروع
  - `Status`: حالة المشروع (Value Object)
  - `CreatedDate`: تاريخ إنشاء المشروع
  - `StartedDate`: تاريخ بدء المشروع (nullable)
  - `SubmissionDate`: تاريخ تسليم المشروع (nullable)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول أساسي في النظام
  - يحتوي على علاقات One-to-Many مع Supervisors, DiscussionCommittees, Deliverables
  - يمكن أن يكون مرتبطاً بـ Team أو Student (ولكن ليس كلاهما في نفس الوقت - مستنتج)

#### 4.2 Teams (الفرق)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات فرق العمل للمشاريع
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للفريق
  - `CreatorId` (FK, nullable): معرف منشئ الفريق
  - `LeaderId` (FK, nullable): معرف قائد الفريق
  - `ProjectId` (FK, nullable): معرف المشروع المرتبط
  - `JoinLink` (UK): رابط الانضمام للفريق (فريد)
  - `WhatsAppGroupLink`: رابط مجموعة واتساب (nullable)
  - `MaxMembers`: الحد الأقصى للأعضاء (افتراضي: 1)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول أساسي في النظام
  - يحتوي على علاقات One-to-Many مع TeamMembers و TeamJoinRequests
  - يمكن أن يكون مرتبطاً بمشروع واحد (ProjectId)

#### 4.3 TeamMembers (أعضاء الفريق)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات أعضاء الفرق
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للعضو
  - `TeamId` (FK): معرف الفريق
  - `StudentId` (FK): معرف الطالب
  - `JoinRequestId` (FK, nullable): معرف طلب الانضمام المرتبط
  - `Role`: دور العضو في الفريق (enum/int)
  - `JoinedDate`: تاريخ الانضمام
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول ربط بين Teams و Students
  - يحتوي على Unique Index على (TeamId, StudentId)
  - DeleteBehavior: Cascade (عند حذف الفريق، يُحذف أعضاؤه)

#### 4.4 TeamJoinRequests (طلبات الانضمام للفريق)
- **النوع**: Core Table
- **الغرض**: تخزين طلبات الطلاب للانضمام للفرق
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للطلب
  - `TeamId` (FK): معرف الفريق
  - `StudentId` (FK): معرف الطالب المتقدم
  - `RequestType`: نوع الطلب (Value Object)
  - `Status`: حالة الطلب (Value Object)
  - `RequestedDate`: تاريخ الطلب
  - `RespondedDate`: تاريخ الرد (nullable)
  - `ResponseMessage`: رسالة الرد (nullable)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة طلبات الانضمام
  - يحتوي على Index على (TeamId, StudentId, Status)
  - DeleteBehavior: Cascade (عند حذف الفريق، تُحذف طلباته)

#### 4.5 ProjectProposals (اقتراحات المشاريع)
- **النوع**: Core Table
- **الغرض**: تخزين اقتراحات المشاريع (من طلاب أو أعضاء هيئة تدريس)
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للاقتراح
  - `ProposedBy` (FK, nullable): معرف الطالب المقترح
  - `ProposedByStaff` (FK, nullable): معرف عضو هيئة التدريس المقترح
  - `AssignedTeamId` (FK, nullable): معرف الفريق المخصص له
  - `Title`: عنوان الاقتراح
  - `Description`: وصف الاقتراح
  - `ProposalType`: نوع الاقتراح (Value Object)
  - `Status`: حالة الاقتراح (Value Object)
  - `CreatedDate`: تاريخ إنشاء الاقتراح
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة اقتراحات المشاريع
  - يمكن أن يكون المقترح طالباً أو عضواً في هيئة التدريس
  - يحتوي على Index على (ProposalType, Status)

#### 4.6 Supervisors (المشرفون)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات المشرفين على المشاريع
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للمشرف
  - `ProjectId` (FK): معرف المشروع
  - `StaffId` (FK): معرف عضو هيئة التدريس (المشرف)
  - `Role`: دور المشرف (enum/int: رئيس، مساعد، etc.)
  - `AssignedDate`: تاريخ التعيين
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول ربط بين GraduationProjects و UniversityStaff
  - يحتوي على Unique Index على (ProjectId, StaffId)
  - DeleteBehavior: Cascade (عند حذف المشروع، يُحذف مشرفوه)

#### 4.7 DiscussionCommittees (لجان المناقشة)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات لجان مناقشة المشاريع
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للجنة
  - `ProjectId` (FK): معرف المشروع
  - `ChairpersonId` (FK): معرف رئيس اللجنة
  - `RoomId` (FK, nullable): معرف القاعة المخصصة
  - `ProposedBy` (FK, nullable): معرف من اقترح اللجنة
  - `ApprovedBy` (FK, nullable): معرف من وافق على اللجنة
  - `ChangedBy` (FK, nullable): معرف من غيّر اللجنة
  - `MemberIds`: معرفات أعضاء اللجنة (مخزنة كـ string مفصولة بفواصل)
  - `Status`: حالة اللجنة (Value Object)
  - `ScheduledDate`: تاريخ المناقشة المجدول (nullable)
  - `ApprovedAt`: تاريخ الموافقة (nullable)
  - `ChangedAt`: تاريخ التغيير (nullable)
  - `CancellationReason`: سبب الإلغاء (nullable)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة لجان المناقشة
  - يحتوي على علاقة Many-to-One اختيارية مع Rooms
  - MemberIds مخزنة كـ string (ملاحظة: قد يكون من الأفضل استخدام جدول منفصل)
  - DeleteBehavior: Cascade على ProjectId, SetNull على RoomId
  - يحتوي على Indexes على ProjectId, Status, RoomId, ScheduledDate

#### 4.8 Rooms (القاعات)
- **النوع**: Core Table (Lookup Table)
- **الغرض**: تخزين معلومات القاعات المتاحة للمناقشات
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للقاعة
  - `Name`: اسم القاعة
  - `Location`: موقع القاعة (nullable)
  - `Capacity`: السعة (عدد الأشخاص)
  - `AvailableFrom`: وقت التوفر من (TimeSpan, nullable)
  - `AvailableTo`: وقت التوفر إلى (TimeSpan, nullable)
  - `IsActive`: هل القاعة نشطة (افتراضي: true)
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول مرجعي للقاعات
  - يحتوي على علاقة One-to-Many مع DiscussionCommittees
  - يحتوي على Index على IsActive و Name

#### 4.9 Deliverables (التسليمات)
- **النوع**: Core Table
- **الغرض**: تخزين معلومات التسليمات المقدمة للمشاريع
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للتسليم
  - `ProjectId` (FK): معرف المشروع
  - `Title`: عنوان التسليم
  - `Description`: وصف التسليم
  - `Type`: نوع التسليم (Value Object)
  - `FileLink`: رابط الملف
  - `SubmittedDate`: تاريخ التسليم
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة التسليمات
  - يحتوي على علاقة One-to-Many مع DeliverableEvaluations
  - DeleteBehavior: Cascade على Evaluations
  - يحتوي على Index على ProjectId

#### 4.10 DeliverableEvaluations (تقييمات التسليمات)
- **النوع**: Core Table
- **الغرض**: تخزين تقييمات المشرفين للتسليمات
- **الأعمدة الرئيسية**:
  - `Id` (PK): المعرف الفريد للتقييم
  - `DeliverableId` (FK): معرف التسليم
  - `EvaluatedBy` (FK): معرف من قام بالتقييم (من UniversityStaff)
  - `Status`: حالة التقييم (Value Object)
  - `Score`: الدرجة (nullable, decimal(5,2))
  - `Comments`: التعليقات (nullable)
  - `EvaluationDate`: تاريخ التقييم
  - `CreatedAt`, `UpdatedAt`: تواريخ الإنشاء والتحديث
- **الملاحظات**: 
  - جدول لإدارة تقييمات التسليمات
  - DeleteBehavior: Cascade (عند حذف التسليم، تُحذف تقييماته)
  - يحتوي على Indexes على DeliverableId و EvaluatedBy

---

## 🔗 شرح العلاقات

### العلاقات الأساسية (Core Relationships)

#### 1. العلاقات الأكاديمية

**1.1 Colleges → Departments (One-to-Many)**
- **الجدول الأب**: Colleges
- **الجدول الابن**: Departments
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `Departments.CollegeId` → `Colleges.Id`
- **DeleteBehavior**: Restrict
- **السبب**: كل كلية تحتوي على عدة أقسام، ولا يمكن حذف كلية إذا كانت تحتوي على أقسام

**1.2 Departments → Students (One-to-Many)**
- **الجدول الأب**: Departments
- **الجدول الابن**: Students
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `Students.DepartmentId` → `Departments.Id`
- **DeleteBehavior**: Restrict
- **السبب**: كل قسم يحتوي على عدة طلاب، ولا يمكن حذف قسم إذا كان يحتوي على طلاب

**1.3 Departments → UniversityStaff (One-to-Many)**
- **الجدول الأب**: Departments
- **الجدول الابن**: UniversityStaff
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `UniversityStaff.DepartmentId` → `Departments.Id`
- **DeleteBehavior**: Restrict (مستنتج من السياق)
- **السبب**: كل قسم يحتوي على عدة أعضاء هيئة تدريس

**1.4 Departments → UniversityStaff (One-to-One, Optional) - HeadId**
- **الجدول الأب**: UniversityStaff
- **الجدول الابن**: Departments
- **نوع العلاقة**: One-to-One (Optional)
- **المفتاح الأجنبي**: `Departments.HeadId` → `UniversityStaff.Id`
- **السبب**: كل قسم يمكن أن يكون له رئيس واحد (IsHead = true)

---

#### 2. العلاقات الهوية (Identity Relationships)

**2.1 Users → Students (One-to-One, Optional)**
- **الجدول الأب**: Users
- **الجدول الابن**: Students (مرجع)
- **نوع العلاقة**: One-to-One (Optional)
- **المفتاح الأجنبي**: `Users.StudentId` → `Students.Id` (nullable, unique)
- **السبب**: كل مستخدم يمكن أن يكون مرتبطاً بطالب واحد (إذا كان UserType = Student)

**2.2 Users → UniversityStaff (One-to-One, Optional)**
- **الجدول الأب**: Users
- **الجدول الابن**: UniversityStaff (مرجع)
- **نوع العلاقة**: One-to-One (Optional)
- **المفتاح الأجنبي**: `Users.StaffId` → `UniversityStaff.Id` (nullable, unique)
- **السبب**: كل مستخدم يمكن أن يكون مرتبطاً بعضو هيئة تدريس واحد (إذا كان UserType = Staff)

**2.3 Users → UserRoles (One-to-Many)**
- **الجدول الأب**: Users
- **الجدول الابن**: UserRoles (Owned Entity)
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `UserRoles.UserId` → `Users.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل مستخدم يمكن أن يكون له عدة أدوار، وعند حذف المستخدم تُحذف أدواره

**2.4 Roles → UserRoles (One-to-Many)**
- **الجدول الأب**: Roles
- **الجدول الابن**: UserRoles
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `UserRoles.RoleId` → `Roles.Id`
- **السبب**: كل دور يمكن أن يكون مرتبطاً بعدة مستخدمين (Many-to-Many عبر UserRoles)

**2.5 Users → UserPermissions (One-to-Many)**
- **الجدول الأب**: Users
- **الجدول الابن**: UserPermissions
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `UserPermissions.UserId` → `Users.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل مستخدم يمكن أن يكون له صلاحيات مباشرة، وعند حذف المستخدم تُحذف صلاحياته

**2.6 Permissions → UserPermissions (One-to-Many)**
- **الجدول الأب**: Permissions
- **الجدول الابن**: UserPermissions
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `UserPermissions.PermissionId` → `Permissions.Id`
- **السبب**: كل صلاحية يمكن أن تكون مرتبطة بعدة مستخدمين (Many-to-Many عبر UserPermissions)

**2.7 Roles → RolePermissions (One-to-Many)**
- **الجدول الأب**: Roles
- **الجدول الابن**: RolePermissions
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `RolePermissions.RoleId` → `Roles.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل دور يحتوي على عدة صلاحيات، وعند حذف الدور تُحذف صلاحياته

**2.8 Permissions → RolePermissions (One-to-Many)**
- **الجدول الأب**: Permissions
- **الجدول الابن**: RolePermissions
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `RolePermissions.PermissionId` → `Permissions.Id`
- **السبب**: كل صلاحية يمكن أن تكون مرتبطة بعدة أدوار (Many-to-Many عبر RolePermissions)

**2.9 Users → RefreshTokens (One-to-Many)**
- **الجدول الأب**: Users
- **الجدول الابن**: RefreshTokens
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `RefreshTokens.UserId` → `Users.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل مستخدم يمكن أن يكون له عدة رموز تحديث، وعند حذف المستخدم تُحذف رموزه

**2.10 Users → Notifications (One-to-Many)**
- **الجدول الأب**: Users
- **الجدول الابن**: Notifications
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `Notifications.UserId` → `Users.Id`
- **السبب**: كل مستخدم يمكن أن يكون له عدة إشعارات

**2.11 Users → AuditLogs (One-to-Many)**
- **الجدول الأب**: Users
- **الجدول الابن**: AuditLogs
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `AuditLogs.UserId` → `Users.Id`
- **السبب**: كل مستخدم يمكن أن يقوم بعدة عمليات مسجلة في سجلات التدقيق

---

#### 3. العلاقات الخاصة بالمشاريع (Projects Relationships)

**3.1 GraduationProjects → Supervisors (One-to-Many)**
- **الجدول الأب**: GraduationProjects
- **الجدول الابن**: Supervisors
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `Supervisors.ProjectId` → `GraduationProjects.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل مشروع يمكن أن يكون له عدة مشرفين (رئيس، مساعد، etc.)، وعند حذف المشروع يُحذف مشرفوه

**3.2 GraduationProjects → DiscussionCommittees (One-to-Many)**
- **الجدول الأب**: GraduationProjects
- **الجدول الابن**: DiscussionCommittees
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `DiscussionCommittees.ProjectId` → `GraduationProjects.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل مشروع يمكن أن يكون له عدة لجان مناقشة (تاريخية أو حالية)، وعند حذف المشروع تُحذف لجانه

**3.3 GraduationProjects → Deliverables (One-to-Many)**
- **الجدول الأب**: GraduationProjects
- **الجدول الابن**: Deliverables
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `Deliverables.ProjectId` → `GraduationProjects.Id`
- **السبب**: كل مشروع يمكن أن يكون له عدة تسليمات

**3.4 GraduationProjects → Teams (One-to-One, Optional)**
- **الجدول الأب**: GraduationProjects
- **الجدول الابن**: Teams (مرجع)
- **نوع العلاقة**: One-to-One (Optional)
- **المفتاح الأجنبي**: `GraduationProjects.TeamId` → `Teams.Id` (nullable)
- **السبب**: كل مشروع يمكن أن يكون مرتبطاً بفريق واحد (إذا كان مشروع جماعي)

**3.5 GraduationProjects → ProjectProposals (One-to-One, Optional)**
- **الجدول الأب**: GraduationProjects
- **الجدول الابن**: ProjectProposals (مرجع)
- **نوع العلاقة**: One-to-One (Optional)
- **المفتاح الأجنبي**: `GraduationProjects.ProjectProposalId` → `ProjectProposals.Id` (nullable)
- **السبب**: كل مشروع يمكن أن يكون قد نشأ من اقتراح واحد

**3.6 Teams → TeamMembers (One-to-Many)**
- **الجدول الأب**: Teams
- **الجدول الابن**: TeamMembers
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `TeamMembers.TeamId` → `Teams.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل فريق يحتوي على عدة أعضاء، وعند حذف الفريق يُحذف أعضاؤه

**3.7 Teams → TeamJoinRequests (One-to-Many)**
- **الجدول الأب**: Teams
- **الجدول الابن**: TeamJoinRequests
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `TeamJoinRequests.TeamId` → `Teams.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل فريق يمكن أن يكون له عدة طلبات انضمام، وعند حذف الفريق تُحذف طلباته

**3.8 Deliverables → DeliverableEvaluations (One-to-Many)**
- **الجدول الأب**: Deliverables
- **الجدول الابن**: DeliverableEvaluations
- **نوع العلاقة**: One-to-Many
- **المفتاح الأجنبي**: `DeliverableEvaluations.DeliverableId` → `Deliverables.Id`
- **DeleteBehavior**: Cascade
- **السبب**: كل تسليم يمكن أن يكون له عدة تقييمات (من مشرفين مختلفين)، وعند حذف التسليم تُحذف تقييماته

**3.9 DiscussionCommittees → Rooms (Many-to-One, Optional)**
- **الجدول الأب**: Rooms
- **الجدول الابن**: DiscussionCommittees
- **نوع العلاقة**: Many-to-One (Optional)
- **المفتاح الأجنبي**: `DiscussionCommittees.RoomId` → `Rooms.Id` (nullable)
- **DeleteBehavior**: SetNull
- **السبب**: كل لجنة مناقشة يمكن أن تكون مرتبطة بقاعة واحدة، وعند حذف القاعة يُصبح RoomId = null

**3.10 TeamMembers → TeamJoinRequests (One-to-One, Optional)**
- **الجدول الأب**: TeamJoinRequests
- **الجدول الابن**: TeamMembers (مرجع)
- **نوع العلاقة**: One-to-One (Optional)
- **المفتاح الأجنبي**: `TeamMembers.JoinRequestId` → `TeamJoinRequests.Id` (nullable)
- **السبب**: كل عضو في الفريق يمكن أن يكون قد انضم من خلال طلب انضمام واحد

---

### العلاقات المستنتجة (Inferred Relationships)

**ملاحظة**: العلاقات التالية مستنتجة من وجود Foreign Keys ولكن لا توجد علاقات صريحة في التكوين:

**1. Students → TeamMembers (One-to-Many)**
- **مستنتجة من**: `TeamMembers.StudentId` → `Students.Id`
- **السبب**: كل طالب يمكن أن يكون عضواً في عدة فرق

**2. Students → TeamJoinRequests (One-to-Many)**
- **مستنتجة من**: `TeamJoinRequests.StudentId` → `Students.Id`
- **السبب**: كل طالب يمكن أن يقدم عدة طلبات انضمام

**3. UniversityStaff → Supervisors (One-to-Many)**
- **مستنتجة من**: `Supervisors.StaffId` → `UniversityStaff.Id`
- **السبب**: كل عضو هيئة تدريس يمكن أن يكون مشرفاً على عدة مشاريع

**4. UniversityStaff → DiscussionCommittees (One-to-Many) - كرئيس**
- **مستنتجة من**: `DiscussionCommittees.ChairpersonId` → `UniversityStaff.Id`
- **السبب**: كل عضو هيئة تدريس يمكن أن يكون رئيساً لعدة لجان

**5. UniversityStaff → DeliverableEvaluations (One-to-Many)**
- **مستنتجة من**: `DeliverableEvaluations.EvaluatedBy` → `UniversityStaff.Id`
- **السبب**: كل عضو هيئة تدريس يمكن أن يقيم عدة تسليمات

**6. ProjectProposals → Teams (One-to-One, Optional)**
- **مستنتجة من**: `ProjectProposals.AssignedTeamId` → `Teams.Id` (nullable)
- **السبب**: كل اقتراح يمكن أن يكون مخصصاً لفريق واحد

**7. ProjectProposals → Students (One-to-Many, Optional)**
- **مستنتجة من**: `ProjectProposals.ProposedBy` → `Students.Id` (nullable)
- **السبب**: كل طالب يمكن أن يقترح عدة مشاريع

**8. ProjectProposals → UniversityStaff (One-to-Many, Optional)**
- **مستنتجة من**: `ProjectProposals.ProposedByStaff` → `UniversityStaff.Id` (nullable)
- **السبب**: كل عضو هيئة تدريس يمكن أن يقترح عدة مشاريع

---

## 📝 ملاحظات عامة

### 1. أنواع البيانات
- جميع المعرفات (IDs) من نوع `Guid` (uniqueidentifier في SQL Server)
- جميع التواريخ من نوع `DateTimeOffset` (باستثناء OutboxMessages التي تستخدم `DateTime`)
- معظم النصوص لها حدود أقصى للطول (MaxLength)

### 2. Value Objects
- العديد من الحقول تستخدم Value Objects (مثل ProjectStatus, UserType, etc.) وتُخزن كـ strings في قاعدة البيانات

### 3. Delete Behaviors
- **Cascade**: عند حذف الأب، يُحذف الابن تلقائياً
- **Restrict**: لا يمكن حذف الأب إذا كان يحتوي على أبناء
- **SetNull**: عند حذف الأب، يُصبح المفتاح الأجنبي في الابن = null

### 4. Indexes
- جميع المفاتيح الأساسية (PK) لها Index تلقائياً
- معظم المفاتيح الأجنبية (FK) لها Index لتحسين الأداء
- بعض الحقول الفريدة (UK) لها Unique Index
- بعض الحقول الشائعة الاستخدام لها Index (مثل Status, CreatedAt)

### 5. Owned Entities
- `UserRoles` هي Owned Entity مملوكة من قبل `Users`، مما يعني أنها تُحفظ في نفس الجدول أو جدول منفصل مرتبط بشكل وثيق

### 6. Outbox Pattern
- `OutboxMessages` يستخدم لتنفيذ Outbox Pattern لضمان نشر أحداث الدومين بعد نجاح المعاملة

---

## ✅ الخلاصة

هذا النظام يحتوي على:
- **4 جداول أكاديمية**: Colleges, Departments, Students, UniversityStaff
- **8 جداول هوية**: Users, Roles, Permissions, UserRoles, RolePermissions, UserPermissions, RefreshTokens, AuditLogs
- **2 جداول مشتركة**: Notifications, OutboxMessages
- **10 جداول مشاريع**: GraduationProjects, Teams, TeamMembers, TeamJoinRequests, ProjectProposals, Supervisors, DiscussionCommittees, Rooms, Deliverables, DeliverableEvaluations

**إجمالي الجداول: 24 جدول**

جميع العلاقات موثقة ومحددة بوضوح في المخطط أعلاه.

