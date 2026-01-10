# إصلاح إشعارات اعتماد المناقشة

## المشكلة

بعد اعتماد رئيس القسم لموعد المناقشة، لم يكن يحدث شيء:
- ❌ لا إشعارات
- ❌ لا تحديث حالة المشروع
- ❌ لا إشعارات للمشرف

## الحلول المطبقة

### 1. ✅ إصلاح الإشعارات للطلاب

**المشكلة**: كانت الإشعارات تُنشأ باستخدام `StudentId` مباشرة بدلاً من `UserId`

**الحل**:
- استخدام `IUserRepository.GetByStudentIdAsync` للحصول على `UserId`
- إذا كان `User` موجوداً، إنشاء إشعار مع `UserId` وإرساله عبر SignalR
- إذا لم يكن `User` موجوداً، إنشاء إشعار مع `StudentId` كـ `RelatedEntityId` (سيتم إرساله لاحقاً عند إنشاء الحساب)

### 2. ✅ إصلاح الإشعارات لأعضاء اللجنة

**المشكلة**: كانت الإشعارات تُنشأ باستخدام `StaffId` مباشرة بدلاً من `UserId`

**الحل**:
- استخدام `IUserRepository.GetByStaffIdAsync` للحصول على `UserId`
- إذا كان `User` موجوداً، إنشاء إشعار مع `UserId` وإرساله عبر SignalR
- إذا لم يكن `User` موجوداً، إنشاء إشعار مع `StaffId` كـ `RelatedEntityId`

### 3. ✅ إضافة إشعارات للمشرف

**المشكلة**: لم يكن يتم إرسال إشعار للمشرف عند اعتماد المناقشة

**الحل**:
- إضافة method `NotifySupervisorAsync`
- الحصول على المشرف الأول من `project.Supervisors`
- إنشاء إشعار وإرساله عبر SignalR

### 4. ✅ تحديث حالة المشروع

**المشكلة**: لم يكن يتم تحديث حالة المشروع بعد اعتماد المناقشة

**الحل**:
- بعد اعتماد المناقشة، إذا كان المشروع في حالة `InProgress`، يتم تحديثه إلى `Defended`
- استخدام `project.ChangeStatus(ProjectStatus.Defended)`

### 5. ✅ إضافة SignalR Notifications

**المشكلة**: كانت الإشعارات تُحفظ فقط في قاعدة البيانات بدون إرسال real-time

**الحل**:
- إضافة `INotificationService` للـ dependency injection
- إرسال جميع الإشعارات عبر `SendNotificationToUserAsync` بعد حفظها

## الكود المحدث

### Dependencies المضافة:
```csharp
private readonly IUserRepository _userRepository;
private readonly INotificationService _notificationService;
```

### تحديث حالة المشروع:
```csharp
// Update project status to Defended if it's InProgress
if (project.Status == ProjectStatus.InProgress && project.Status.CanTransitionTo(ProjectStatus.Defended))
{
    project.ChangeStatus(ProjectStatus.Defended);
}
```

### إشعارات للطلاب:
```csharp
// Get User.Id from StudentId
var studentUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);

if (studentUser != null)
{
    // Create notification with UserId
    var notification = Notification.Create(studentUser.Id, ...);
    await _notificationRepository.AddAsync(notification, cancellationToken);
    
    // Send real-time notification via SignalR
    await _notificationService.SendNotificationToUserAsync(studentUser.Id, notificationDto, cancellationToken);
}
else
{
    // Create notification with StudentId (will be sent when user account is created)
    var notification = Notification.Create(Guid.Empty, ..., member.StudentId, "Student");
    await _notificationRepository.AddAsync(notification, cancellationToken);
}
```

### إشعارات لأعضاء اللجنة:
نفس المنطق ولكن باستخدام `GetByStaffIdAsync`

### إشعارات للمشرف:
```csharp
private async Task NotifySupervisorAsync(
    GraduationProject project,
    DateTime discussionDate,
    CancellationToken cancellationToken)
{
    var supervisor = project.Supervisors?.FirstOrDefault();
    if (supervisor == null)
        return;

    var supervisorUser = await _userRepository.GetByStaffIdAsync(supervisor.StaffId, cancellationToken);
    if (supervisorUser == null)
        return;

    // Create and send notification...
}
```

## السيناريو الكامل بعد الاعتماد

1. ✅ **اعتماد المناقشة**: يتم تحديث `DiscussionCommittee.Status` إلى `Approved`
2. ✅ **تحديث حالة المشروع**: إذا كان `InProgress` → `Defended`
3. ✅ **إشعارات للطلاب**: جميع أعضاء الفريق يستلمون إشعارات
4. ✅ **إشعارات لأعضاء اللجنة**: رئيس اللجنة + الأعضاء يستلمون إشعارات
5. ✅ **إشعار للمشرف**: المشرف يستلم إشعار
6. ✅ **Real-time Notifications**: جميع الإشعارات تُرسل عبر SignalR
7. ✅ **Domain Events**: يتم رفع `DiscussionApprovedEvent`

## ملاحظات

- إذا لم يكن للمشروع مشرف، لن يتم إرسال إشعار للمشرف (لا خطأ)
- إذا لم يكن لأحد الأعضاء حساب مستخدم، سيتم إنشاء إشعار "معلق" سيتم إرساله عند إنشاء الحساب
- جميع الإشعارات تُحفظ في قاعدة البيانات وتُرسل عبر SignalR

