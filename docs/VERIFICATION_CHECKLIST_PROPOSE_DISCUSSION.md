# قائمة التحقق من تقديم اقتراح المناقشة

## ✅ الخطوات المطلوبة بعد تقديم الطالب لاقتراح المناقشة

### 1. حفظ البيانات في قاعدة البيانات
- [x] **DiscussionCommittee** يتم إنشاؤه مع `Status = "PendingDepartmentReview"`
- [x] **DiscussionCommittee** يتم إضافته إلى DbContext عبر `AddDiscussionCommitteeAsync()`
- [x] **Domain Events** يتم إضافتها عبر `RaiseDiscussionProposedEvents()`
- [x] **Notifications** يتم إرسالها للطلاب وأعضاء اللجنة
- [x] **SaveChangesAsync()** يتم استدعاؤه لحفظ كل شيء

### 2. Domain Events
- [x] **DiscussionProposedEvent** يتم إضافته
- [x] **DiscussionPendingReviewEvent** يتم إضافته
- [x] **Domain Events** يتم حفظها في Outbox عبر `AddDomainEventsAsOutboxMessages()`

### 3. الإشعارات
- [x] **إشعارات للطلاب**: يتم إرسال إشعار لكل عضو في الفريق
- [x] **إشعارات لأعضاء اللجنة**: يتم إرسال إشعار للرئيس والأعضاء

### 4. عرض المناقشات المعلقة لرئيس القسم
- [x] **GetPendingDiscussionsQuery** يستخدم `GetAllAsync()` الذي يحمل `DiscussionCommittees` عبر `Include()`
- [x] **Filtering**: يتم تصفية المناقشات حسب `Status.Value == "PendingDepartmentReview"`
- [x] **Department Filtering**: يمكن تصفية حسب `DepartmentId` إذا كان محدداً

### 5. التحقق من البيانات
- [x] **Committee Status**: يجب أن يكون `"PendingDepartmentReview"`
- [x] **Committee في DB**: يجب أن يكون موجوداً في جدول `DiscussionCommittees`
- [x] **Domain Events في Outbox**: يجب أن تكون موجودة في جدول `OutboxMessages`
- [x] **Notifications**: يجب أن تكون موجودة في جدول `Notifications`

## 🔍 نقاط التحقق

### 1. في قاعدة البيانات
```sql
-- التحقق من وجود Committee
SELECT * FROM DiscussionCommittees 
WHERE ProjectId = 'ee949552-9bb3-4423-9ddc-e4dfb6d10756'
AND Status = 'PendingDepartmentReview'

-- التحقق من Domain Events في Outbox
SELECT * FROM OutboxMessages 
WHERE Type LIKE '%DiscussionProposedEvent%' 
   OR Type LIKE '%DiscussionPendingReviewEvent%'
ORDER BY OccurredOn DESC

-- التحقق من Notifications
SELECT * FROM Notifications 
WHERE RelatedEntityId = 'ee949552-9bb3-4423-9ddc-e4dfb6d10756'
AND Type = 'DiscussionScheduled'
ORDER BY CreatedAt DESC
```

### 2. في API
```http
GET /api/GraduationProjects/discussions/pending
Authorization: Bearer {token}
```

يجب أن يعيد:
- قائمة بالمناقشات المعلقة
- كل مناقشة تحتوي على: ProjectId, ProjectTitle, DiscussionId, ScheduledDate, ChairpersonName, RoomName

### 3. في Frontend
- [x] **PendingDiscussionsPage** يجب أن تعرض المناقشات المعلقة
- [x] **ApproveDiscussionModal** يجب أن تفتح عند النقر على "عرض التفاصيل"

## ⚠️ ملاحظات مهمة

1. **لا يتم UPDATE على GraduationProject**: لأننا أضفنا Committee مباشرة إلى DbContext دون تعديل collection
2. **Domain Events**: يتم حفظها في Outbox ويتم معالجتها لاحقاً عبر `ProcessOutboxMessagesJob`
3. **Notifications**: يتم إرسالها فوراً عبر SignalR (إذا كان متاحاً)

## 🐛 مشاكل محتملة

### المشكلة 1: Committee لا يظهر في GetPendingDiscussions
**السبب**: قد يكون `GetAllAsync()` لا يحمل Committees بشكل صحيح
**الحل**: تأكد من أن `Include(p => p.DiscussionCommittees)` موجود في `GetAllAsync()`

### المشكلة 2: Domain Events لا تظهر في Outbox
**السبب**: قد يكون `AddDomainEventsAsOutboxMessages()` لا يعمل بشكل صحيح
**الحل**: تأكد من أن `project.RaiseDiscussionProposedEvents()` يتم استدعاؤه قبل `SaveChangesAsync()`

### المشكلة 3: Notifications لا تصل
**السبب**: قد يكون هناك مشكلة في إرسال الإشعارات
**الحل**: تأكد من أن `NotificationRepository.AddAsync()` يتم استدعاؤه قبل `SaveChangesAsync()`

