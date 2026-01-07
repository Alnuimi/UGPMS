# إصلاحات تقديم اقتراح المناقشة

## المشاكل التي تم إصلاحها

### 1. ✅ إضافة رابط صفحة المناقشات المعلقة في الـ Sidebar

**المشكلة**: صفحة `/department-head/pending-discussions` موجودة لكن لا تظهر في الـ Sidebar

**الحل**: تم إضافة رابط في `Sidebar.tsx`:
```typescript
{ 
  path: '/department-head/pending-discussions', 
  labelKey: 'sidebar.pendingDiscussions', 
  icon: ClipboardCheck, 
  permission: 'Projects.ReadPendingDiscussions', 
  role: 'DepartmentHead'
}
```

**الترجمات**: تم إضافة:
- `ar.json`: `"pendingDiscussions": "المناقشات المعلقة"`
- `en.json`: `"pendingDiscussions": "Pending Discussions"`

### 2. ✅ إرسال الإشعارات عبر SignalR

**المشكلة**: الإشعارات يتم حفظها في قاعدة البيانات لكن لا يتم إرسالها فوراً عبر SignalR

**الحل**: تم إضافة:
- `IUserRepository` للحصول على `User.Id` من `StudentId` أو `StaffId`
- `INotificationService` لإرسال الإشعارات الفورية عبر SignalR

**التغييرات في `ProposeDiscussionCommandHandler`**:
1. إضافة `IUserRepository` و `INotificationService` في Constructor
2. تحويل `StudentId` إلى `User.Id` للطلاب
3. تحويل `StaffId` إلى `User.Id` لأعضاء اللجنة
4. إرسال الإشعارات الفورية عبر `_notificationService.SendNotificationToUserAsync()`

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

### في قاعدة البيانات:
```sql
SELECT * FROM Notifications 
WHERE RelatedEntityId = 'ee949552-9bb3-4423-9ddc-e4dfb6d10756'
AND Type = 'DiscussionScheduled'
ORDER BY CreatedAt DESC
```

### في Frontend:
- يجب أن تظهر الإشعارات في:
  - Navbar (جرس الإشعارات)
  - صفحة الإشعارات (`/notifications`)
  - SignalR real-time notifications (إذا كان المستخدم متصل)

## ملاحظات

1. **الإشعارات للطلاب**: يتم إرسالها لكل عضو في الفريق
2. **الإشعارات لأعضاء اللجنة**: يتم إرسالها للرئيس والأعضاء
3. **SignalR**: يجب أن يكون المستخدم متصل بـ SignalR Hub ليستلم الإشعارات الفورية
4. **Fallback**: حتى لو لم يكن SignalR متصل، الإشعارات محفوظة في قاعدة البيانات وستظهر عند فتح صفحة الإشعارات

