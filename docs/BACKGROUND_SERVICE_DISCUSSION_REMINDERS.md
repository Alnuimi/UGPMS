# Background Service - Discussion Reminders

**Date**: 2026-01-06  
**Status**: ✅ **COMPLETED**

---

## 📋 Overview

Background Service لإرسال إشعارات التذكير قبل موعد المناقشة باستخدام Quartz Scheduler.

---

## 🎯 Features

### 1. Automated Reminder Notifications
- ✅ إرسال إشعارات تذكير قبل 7 أيام من المناقشة
- ✅ إرسال إشعارات تذكير قبل 3 أيام من المناقشة
- ✅ إرسال إشعارات تذكير قبل 1 يوم من المناقشة (غداً)

### 2. Recipients
- ✅ أعضاء اللجنة (رئيس اللجنة + الأعضاء)
- ✅ أعضاء الفريق (الطلاب)

### 3. Duplicate Prevention
- ✅ التحقق من عدم إرسال نفس الإشعار مرتين
- ✅ تتبع الإشعارات المرسلة

---

## 📁 Files Created

### 1. Domain Layer
- ✅ `IGraduationProjectRepository.GetDiscussionsNeedingRemindersAsync()` - Method للبحث عن المناقشات

### 2. Infrastructure Layer
- ✅ `Notifications/DiscussionReminderOptions.cs` - خيارات الإعداد
- ✅ `Notifications/DiscussionReminderJob.cs` - Quartz Job للبحث وإرسال الإشعارات
- ✅ `Notifications/DiscussionReminderJobSetup.cs` - إعداد Quartz Scheduler

### 3. Configuration
- ✅ `appsettings.json` - إعدادات DiscussionReminders

---

## ⚙️ Configuration

### appsettings.json
```json
{
  "DiscussionReminders": {
    "ReminderDays": [ 7, 3, 1 ],
    "CheckTime": "09:00",
    "CheckIntervalHours": 24
  }
}
```

### Options:
- **ReminderDays**: أيام التذكير (افتراضي: [7, 3, 1])
- **CheckTime**: وقت فحص المناقشات (افتراضي: "09:00")
- **CheckIntervalHours**: الفترة بين كل فحص بالساعات (افتراضي: 24)

---

## 🔄 How It Works

### 1. Job Execution
- يتم تشغيل Job كل 24 ساعة (قابل للتعديل)
- يبحث عن المناقشات المعتمدة التي تحتاج إشعارات

### 2. Reminder Logic
```csharp
// لكل يوم تذكير (7, 3, 1)
foreach (var reminderDays in [7, 3, 1])
{
    // البحث عن المناقشات بعد X أيام
    var discussions = GetDiscussionsNeedingRemindersAsync(reminderDays);
    
    // إرسال إشعارات للمستلمين
    foreach (var discussion in discussions)
    {
        SendReminderNotifications(discussion, reminderDays);
    }
}
```

### 3. Recipient Collection
- **Committee Members**: رئيس اللجنة + الأعضاء
- **Team Members**: أعضاء الفريق (الطلاب)
- **Single Student**: إذا كان المشروع لطالب واحد

### 4. Notification Content
- **7 days**: "تذكير: موعد مناقشة مشروع '{title}' بعد 7 أيام في {date}"
- **3 days**: "تذكير: موعد مناقشة مشروع '{title}' بعد 3 أيام في {date}"
- **1 day**: "تذكير: موعد مناقشة مشروع '{title}' غداً في {date}"

---

## 🔍 Repository Method

### GetDiscussionsNeedingRemindersAsync
```csharp
Task<IEnumerable<(GraduationProject Project, DiscussionCommittee Committee)>> 
    GetDiscussionsNeedingRemindersAsync(
        int daysUntilDiscussion, 
        CancellationToken cancellationToken = default)
```

**Logic**:
1. البحث عن جميع المناقشات المعتمدة (`Status = "Approved"`) التي لديها تاريخ
2. تصفية النتائج في الذاكرة حسب التاريخ (لتجنب مشاكل ترجمة EF Core مع Value Objects)
3. جلب الـ Projects المرتبطة
4. إرجاع قائمة من (Project, Committee)

**Note**: يتم استخدام `EF.Property<string>` للوصول مباشرة إلى القيمة المخزنة في قاعدة البيانات، ثم التصفية في الذاكرة لتجنب مشاكل ترجمة EF Core مع Value Objects.

---

## 📊 Job Flow

```
1. Job Starts (Every 24 hours)
   ↓
2. For each reminder day (7, 3, 1):
   ↓
3. Get discussions needing reminders
   ↓
4. For each discussion:
   ↓
5. Get recipients (committee + team)
   ↓
6. For each recipient:
   ↓
7. Check if already notified
   ↓
8. Create notification
   ↓
9. Save to database
   ↓
10. Send real-time via SignalR
   ↓
11. Save changes
```

---

## 🛡️ Error Handling

- ✅ Try-catch لكل مناقشة (لا تتوقف العملية عند خطأ في مناقشة واحدة)
- ✅ Logging شامل للأخطاء
- ✅ Logging للإشعارات المرسلة

---

## 📝 Logging

### Information Logs:
- "Starting discussion reminder job at {Time}"
- "Found {Count} discussions needing {Days}-day reminders"
- "Sent {Days}-day reminder to user {UserId} for discussion {DiscussionId}"
- "Completed discussion reminder job. Sent {Count} notifications"

### Error Logs:
- "Error sending reminder for discussion {DiscussionId} ({Days} days)"
- "Error executing discussion reminder job"

### Debug Logs:
- "Reminder already sent to user {UserId} for discussion {DiscussionId} ({Days} days)"

---

## ✅ Testing Checklist

- [ ] Test job execution
- [ ] Test finding discussions (7 days)
- [ ] Test finding discussions (3 days)
- [ ] Test finding discussions (1 day)
- [ ] Test recipient collection (committee)
- [ ] Test recipient collection (team)
- [ ] Test recipient collection (single student)
- [ ] Test duplicate prevention
- [ ] Test notification creation
- [ ] Test real-time notification sending
- [ ] Test error handling
- [ ] Test logging

---

## 🎯 Summary

Background Service لإشعارات التذكير **مكتمل وجاهز للاستخدام**:

✅ **Quartz Job** - يعمل كل 24 ساعة  
✅ **Reminder Logic** - 7, 3, 1 أيام قبل الموعد  
✅ **Recipient Collection** - لجنة + فريق  
✅ **Duplicate Prevention** - تجنب الإشعارات المكررة  
✅ **Real-time Notifications** - عبر SignalR  
✅ **Error Handling** - معالجة شاملة للأخطاء  
✅ **Logging** - تسجيل شامل  

---

**Last Updated**: 2026-01-06

