# تصميم نظام مناقشة مشاريع التخرج - Discussion System Design

## 📋 نظرة عامة

هذا المستند يوثق تصميم نظام إدارة مناقشة مشاريع التخرج وفقاً لمبادئ **Domain-Driven Design (DDD)** و **Clean Architecture**.

---

## 🎯 Bounded Contexts و Aggregates

### 1. Projects Bounded Context

#### Aggregate Root: `GraduationProject`
- **الحدود (Boundaries)**: يحتوي على `DiscussionCommittee` كـ Child Entity
- **Invariants**:
  - لا يمكن جدولة مناقشة إلا للمشاريع بحالة `InProgress` أو `Defended`
  - يجب أن يكون للمشروع مشرف معتمد قبل جدولة المناقشة
  - لا يمكن تغيير/إلغاء المناقشة إلا وفقاً للسياسات المحددة

#### Child Entity: `DiscussionCommittee`
- **الحدود**: جزء من `GraduationProject` Aggregate
- **Invariants**:
  - يجب أن يكون هناك على الأقل عضوين (2-5 أعضاء)
  - الرئيس لا يمكن أن يكون في قائمة الأعضاء
  - لا يمكن تغيير الحالة إلا عبر Domain Methods

### 2. Facilities Bounded Context (جديد)

#### Aggregate Root: `Room`
- **الحدود**: إدارة القاعات بشكل مستقل
- **Invariants**:
  - القاعة يجب أن تكون نشطة (`IsActive = true`) للاستخدام
  - لا يمكن حجز قاعة في وقت متداخل مع حجز آخر
  - سعة القاعة يجب أن تكون كافية لعدد أعضاء اللجنة

---

## 📦 Value Objects

### 1. `DiscussionStatus`
```csharp
- Proposed: تم اقتراح الموعد (من طالب/مشرف)
- PendingDepartmentReview: في انتظار مراجعة القسم
- Approved: تم اعتماد الموعد رسمياً
- Cancelled: تم إلغاء الموعد
```

**Invariants**:
- الانتقالات المسموحة:
  - `Proposed` → `PendingDepartmentReview` (تلقائياً عند الاقتراح)
  - `PendingDepartmentReview` → `Approved` (من رئيس القسم)
  - `PendingDepartmentReview` → `Cancelled` (من رئيس القسم)
  - `Approved` → `Cancelled` (حسب السياسات)

### 2. `RoomAvailability`
```csharp
- Available: متاحة
- Reserved: محجوزة
- Maintenance: تحت الصيانة
```

---

## 🔔 Domain Events

### 1. `DiscussionProposedEvent`
- **Trigger**: عند اقتراح موعد مناقشة جديد
- **Payload**: ProjectId, ProposedDate, CommitteeMembers, ProposedBy

### 2. `DiscussionPendingReviewEvent`
- **Trigger**: عند وضع المناقشة في انتظار المراجعة
- **Payload**: ProjectId, DiscussionId

### 3. `DiscussionApprovedEvent`
- **Trigger**: عند اعتماد الموعد من رئيس القسم
- **Payload**: ProjectId, DiscussionId, ApprovedBy, ApprovedAt

### 4. `DiscussionChangedEvent`
- **Trigger**: عند تغيير الموعد
- **Payload**: ProjectId, DiscussionId, OldDate, NewDate, ChangedBy, Reason

### 5. `DiscussionCancelledEvent`
- **Trigger**: عند إلغاء الموعد
- **Payload**: ProjectId, DiscussionId, CancelledBy, Reason

### 6. `DiscussionReminderEvent`
- **Trigger**: قبل الموعد بـ 7 أيام، 3 أيام، يوم واحد
- **Payload**: ProjectId, DiscussionId, ReminderType, DaysUntilDiscussion

---

## 🔐 Business Rules (Invariants)

### 1. جدولة المناقشة
- ✅ المشروع يجب أن يكون في حالة `InProgress` أو `Defended`
- ✅ يجب التحقق من توافر جميع أعضاء اللجنة في التاريخ المقترح
- ✅ يجب التحقق من توافر القاعة في التاريخ المقترح
- ✅ يجب أن يكون هناك على الأقل 2 أعضاء في اللجنة (بالإضافة للرئيس)

### 2. تغيير الموعد
- ✅ قبل 7 أيام: مسموح بدون قيود
- ✅ قبل 3-7 أيام: يحتاج موافقة رئيس القسم
- ✅ قبل أقل من 3 أيام: غير مسموح إلا في حالات استثنائية (يحتاج موافقة خاصة)

### 3. إلغاء الموعد
- ✅ قبل 14 يوم: مسموح
- ✅ قبل 7-14 يوم: يحتاج موافقة رئيس القسم
- ✅ قبل أقل من 7 أيام: غير مسموح إلا في حالات استثنائية

### 4. التحقق من التوافر
- ✅ لا يمكن حجز قاعة في وقت متداخل
- ✅ لا يمكن تعيين عضو لجنة في مناقشتين في نفس الوقت
- ✅ يجب التحقق من توافر الرئيس أيضاً

---

## 🏗️ Architecture Layers

### Domain Layer (Core)
- Entities: `Room`, `DiscussionCommittee` (محدث)
- Value Objects: `DiscussionStatus`, `RoomAvailability`
- Domain Events: جميع الأحداث المذكورة أعلاه
- Repository Interfaces: `IRoomRepository`

### Application Layer (Use Cases)
- Commands:
  - `ProposeDiscussionCommand`
  - `ReviewDiscussionCommand`
  - `ApproveDiscussionCommand`
  - `ChangeDiscussionCommand`
  - `CancelDiscussionCommand`
- Queries:
  - `GetAvailableRoomsQuery`
  - `CheckCommitteeAvailabilityQuery`
  - `GetPendingDiscussionsQuery`

### Infrastructure Layer
- Repository Implementations: `RoomRepository`
- EF Core Configurations: `RoomConfiguration`
- Background Services: `DiscussionReminderService`
- Migrations: إضافة جدول `Rooms`

### API Layer
- Controllers: `RoomsController`, تحديث `GraduationProjectsController`

---

## 📊 Database Schema

### Rooms Table (جديد)
```sql
CREATE TABLE Rooms (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Location NVARCHAR(500),
    Capacity INT NOT NULL,
    AvailableFrom TIME,
    AvailableTo TIME,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL,
    UpdatedAt DATETIME2,
    CreatedBy UNIQUEIDENTIFIER,
    UpdatedBy UNIQUEIDENTIFIER
);
```

### DiscussionCommittees Table (تحديث)
```sql
ALTER TABLE DiscussionCommittees ADD
    Status NVARCHAR(50) NOT NULL DEFAULT 'Proposed',
    RoomId UNIQUEIDENTIFIER NULL,
    ProposedBy UNIQUEIDENTIFIER NULL,
    ApprovedBy UNIQUEIDENTIFIER NULL,
    ApprovedAt DATETIME2 NULL,
    CancellationReason NVARCHAR(1000) NULL,
    ChangedBy UNIQUEIDENTIFIER NULL,
    ChangedAt DATETIME2 NULL;

ALTER TABLE DiscussionCommittees
    ADD CONSTRAINT FK_DiscussionCommittees_Rooms
    FOREIGN KEY (RoomId) REFERENCES Rooms(Id);
```

---

## 🔄 Workflow

### 1. اقتراح موعد المناقشة
```
Student/Supervisor → ProposeDiscussionCommand
  → Check Committee Availability
  → Check Room Availability
  → Create DiscussionCommittee (Status: Proposed)
  → Raise DiscussionProposedEvent
  → Auto-transition to PendingDepartmentReview
  → Raise DiscussionPendingReviewEvent
```

### 2. مراجعة القسم
```
DepartmentHead → ReviewDiscussionCommand
  → Validate Discussion
  → (Optional) Modify Committee/Room/Date
  → Update DiscussionCommittee
```

### 3. اعتماد الموعد
```
DepartmentHead → ApproveDiscussionCommand
  → Validate Discussion
  → Update Status to Approved
  → Raise DiscussionApprovedEvent
  → Send Notifications
```

### 4. تغيير الموعد
```
Authorized User → ChangeDiscussionCommand
  → Check Policy (Days until discussion)
  → If < 7 days: Require DepartmentHead approval
  → Update Date
  → Raise DiscussionChangedEvent
```

### 5. إلغاء الموعد
```
Authorized User → CancelDiscussionCommand
  → Check Policy (Days until discussion)
  → If < 14 days: Require DepartmentHead approval
  → Update Status to Cancelled
  → Raise DiscussionCancelledEvent
```

---

## ✅ Definition of Done (DoD)

- [ ] جميع Domain Entities و Value Objects منفذة
- [ ] جميع Domain Events منفذة
- [ ] Repository Interfaces في Domain Layer
- [ ] Application Layer Commands و Queries منفذة
- [ ] Infrastructure Layer (Repositories, Configurations, Migrations)
- [ ] API Controllers و Endpoints
- [ ] Unit Tests للـ Domain Logic
- [ ] Integration Tests للـ Use Cases
- [ ] Frontend Integration
- [ ] Documentation

---

**تاريخ الإنشاء**: 2025-01-XX  
**آخر تحديث**: 2025-01-XX

