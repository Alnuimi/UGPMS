# إصلاح الإشعارات وصفحة المناقشات المعلقة

## المشاكل التي تم إصلاحها

### 1. ✅ إرسال الإشعارات عند إنشاء الحساب

**المشكلة**: 
- تم إنشاء 4 إشعارات لأعضاء اللجنة لكنهم لا يملكون مستخدمين بعد
- تم إضافة `UserId` في `Notifications` بـ `ID` من `UniversityStaff` (StaffId) بدلاً من `User.Id`
- السؤال: هل سيتم إرسال الإشعارات عندما يقوم أعضاء اللجنة بإنشاء مستخدمين؟

**الحل**:
1. **إضافة Method في `INotificationRepository`**:
   - `GetNotificationsByEntityIdAsync()`: للبحث عن الإشعارات التي تم إنشاؤها بـ StaffId/StudentId
   - `UpdateNotificationUserIdAsync()`: لتحديث `UserId` في الإشعارات

2. **إضافة Logic في `CreateUserCommandHandler`**:
   - بعد إنشاء الحساب، البحث عن الإشعارات المعلقة التي تم إنشاؤها بـ StaffId/StudentId
   - تحديث `UserId` في هذه الإشعارات إلى `User.Id` الجديد
   - إرسال الإشعارات عبر SignalR فوراً

**الكود**:
```csharp
// في CreateUserCommandHandler
private async Task SendPendingNotificationsAsync(User user, CancellationToken cancellationToken)
{
    // البحث عن الإشعارات المعلقة
    var pendingNotifications = await _notificationRepository.GetNotificationsByEntityIdAsync(entityId.Value, cancellationToken);
    
    foreach (var notification in pendingNotifications)
    {
        if (notification.UserId != user.Id)
        {
            // تحديث UserId
            await _notificationRepository.UpdateNotificationUserIdAsync(notification.Id, user.Id, cancellationToken);
            
            // إرسال عبر SignalR
            await _notificationService.SendNotificationToUserAsync(user.Id, notificationDto, cancellationToken);
        }
    }
}
```

### 2. ✅ إضافة ترجمة لصفحة المناقشات المعلقة

**المشكلة**: صفحة المناقشات المعلقة لم تظهر بسبب عدم وجود ترجمة

**الحل**: تم إضافة الترجمات في `ar.json` و `en.json`:
```json
"discussions": {
  "pending": {
    "title": "المناقشات المعلقة للمراجعة",
    "subtitle": "المناقشات التي تحتاج إلى اعتماد من رئيس القسم",
    "count": "مناقشة معلقة",
    "noDiscussions": "لا توجد مناقشات معلقة",
    "noDiscussionsDescription": "جميع المناقشات تم اعتمادها أو لا توجد مناقشات جديدة",
    "members": "عضو",
    "daysUntil": "يوم متبقي",
    "today": "اليوم",
    "viewAndApprove": "عرض والاعتماد"
  }
}
```

## كيفية الوصول إلى صفحة المناقشات المعلقة

1. **كـ Department Head**:
   - افتح الـ Sidebar
   - في قسم "إدارة المشاريع" (Project Management)
   - اضغط على "المناقشات المعلقة" (Pending Discussions)
   - أو اذهب مباشرة إلى: `/department-head/pending-discussions`

2. **الصلاحيات المطلوبة**:
   - Role: `DepartmentHead`
   - Permission: `Projects.ReadPendingDiscussions`

## التحقق من الإشعارات

### الإشعارات القديمة (تم إنشاؤها بـ StaffId):
```sql
-- البحث عن الإشعارات التي تم إنشاؤها بـ StaffId
SELECT * FROM Notifications 
WHERE UserId IN (
    SELECT Id FROM UniversityStaff 
    WHERE Id IN ('982769cf-3e1b-4a23-84fd-0f0bf08a6068', ...)
)
AND Type = 'DiscussionScheduled'
```

### بعد إنشاء الحساب:
- سيتم تحديث `UserId` في هذه الإشعارات إلى `User.Id` الجديد
- سيتم إرسال الإشعارات عبر SignalR فوراً
- ستظهر الإشعارات في:
  - Navbar (جرس الإشعارات)
  - صفحة الإشعارات (`/notifications`)

## ملاحظات مهمة

1. **الإشعارات القديمة**: الإشعارات التي تم إنشاؤها بـ StaffId سيتم تحديثها تلقائياً عند إنشاء الحساب
2. **الإشعارات الجديدة**: الإشعارات الجديدة يتم إنشاؤها فقط إذا كان User موجوداً
3. **SignalR**: يجب أن يكون المستخدم متصل بـ SignalR Hub ليستلم الإشعارات الفورية
4. **Fallback**: حتى لو لم يكن SignalR متصل، الإشعارات محفوظة في قاعدة البيانات وستظهر عند فتح صفحة الإشعارات

