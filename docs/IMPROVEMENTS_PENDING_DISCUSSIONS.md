# تحسينات نظام المناقشات المعلقة

## الملخص

تم تنفيذ جميع التحسينات المطلوبة على نظام المناقشات المعلقة:

### ✅ 1. إضافة ترجمة لصفحة اعتماد المناقشة

**الملفات المحدثة**:
- `frontend/src/i18n/translations/ar.json`
- `frontend/src/i18n/translations/en.json`

**الترجمات المضافة**:
```json
"discussions": {
  "approve": {
    "title": "اعتماد موعد المناقشة",
    "projectLabel": "المشروع",
    "scheduledDate": "تاريخ ووقت المناقشة",
    "chairperson": "رئيس اللجنة",
    "members": "الأعضاء",
    "member": "عضو",
    "room": "القاعة",
    "warning": "سيتم اعتماد موعد المناقشة وإرسال إشعارات لجميع الأطراف المعنية.",
    "approveButton": "اعتماد المناقشة",
    "processing": "جاري المعالجة...",
    "success": "تم اعتماد موعد المناقشة بنجاح",
    "error": "حدث خطأ أثناء اعتماد موعد المناقشة",
    "noStaffId": "معرف الموظف غير موجود"
  }
}
```

### ✅ 2. تحسين UI/UX لصفحة اعتماد المناقشة

**الملف**: `frontend/src/pages/ProjectLifecycle/ApproveDiscussionModal.tsx`

**التحسينات**:
- ✅ تصميم حديث مع gradients وألوان متناسقة
- ✅ عرض واضح لمعلومات المشروع والمناقشة
- ✅ أيقونات مناسبة لكل قسم (Calendar, Users, MapPin)
- ✅ تحذير واضح قبل الاعتماد
- ✅ أزرار تفاعلية مع hover effects
- ✅ حالة loading أثناء المعالجة

### ✅ 3. تصفية المناقشات المعلقة حسب قسم رئيس القسم

**الملفات المحدثة**:
- `src/Sila.API/Controllers/GraduationProjectsController.cs`
- `frontend/src/pages/DepartmentHead/PendingDiscussionsPage.tsx`

**التحسينات**:
- ✅ الحصول على `DepartmentId` تلقائياً من `StaffId` في Controller
- ✅ Frontend يحصل على `departmentId` من `staffDept` تلقائياً
- ✅ رئيس القسم يرى فقط المناقشات المعلقة من قسمه

**الكود**:
```csharp
// في GraduationProjectsController
if (!departmentId.HasValue)
{
    var staffIdClaim = User.FindFirst("StaffId")?.Value;
    if (!string.IsNullOrWhiteSpace(staffIdClaim) && Guid.TryParse(staffIdClaim, out var staffId))
    {
        var staffQuery = new GetUniversityStaffByIdQuery { Id = staffId };
        var staffResult = await _mediator.Send(staffQuery);
        if (staffResult.IsSuccess && staffResult.Value != null)
        {
            departmentId = staffResult.Value.DepartmentId;
        }
    }
}
```

### ✅ 4. إشعارات لرئيس القسم والمشرف عند اقتراح موعد مناقشة

**الملف**: `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ProposeDiscussion/ProposeDiscussionCommandHandler.cs`

**التحسينات**:
- ✅ إضافة `IDepartmentRepository` و `IStudentRepository`
- ✅ إضافة method `GetByHeadIdAsync` في `IDepartmentRepository`
- ✅ إضافة method `NotifyDepartmentHeadAsync` لإرسال إشعار لرئيس القسم
- ✅ إضافة method `NotifySupervisorAsync` لإرسال إشعار للمشرف

**آلية العمل**:
1. عند اقتراح موعد مناقشة، يتم:
   - الحصول على قسم المشروع (من Team Leader أو Student)
   - الحصول على رئيس القسم من `Department.HeadId`
   - إرسال إشعار لرئيس القسم
   - إرسال إشعار للمشرف (إذا كان موجوداً)

**محتوى الإشعارات**:
- **لرئيس القسم**: "اقتراح موعد مناقشة جديد - يرجى مراجعة والاعتماد"
- **للمشرف**: "اقتراح موعد مناقشة مشروعك - في انتظار موافقة القسم"

### ✅ 5. Widget للمناقشات المعلقة في داشبورد رئيس القسم

**الملفات المضافة**:
- `frontend/src/components/Dashboard/DepartmentHead/PendingDiscussionsWidget.tsx`

**الملفات المحدثة**:
- `frontend/src/components/Dashboard/DepartmentHead/DepartmentHeadDashboard.tsx`
- `frontend/src/i18n/translations/ar.json`
- `frontend/src/i18n/translations/en.json`

**المميزات**:
- ✅ عرض عدد المناقشات المعلقة
- ✅ عرض أول 3 مناقشات مع:
  - عنوان المشروع
  - تاريخ ووقت المناقشة
  - عدد الأيام المتبقية (مع ألوان تحذيرية)
- ✅ زر "عرض الكل" للانتقال إلى صفحة المناقشات المعلقة
- ✅ تصميم responsive ومتناسق مع باقي الداشبورد

### ✅ 6. Widget للمناقشات المعلقة في داشبورد المشرف

**الملفات المضافة**:
- `frontend/src/components/Dashboard/Supervisor/PendingDiscussionsWidget.tsx`

**الملفات المحدثة**:
- `frontend/src/pages/Dashboard.tsx`
- `frontend/src/i18n/translations/ar.json`
- `frontend/src/i18n/translations/en.json`

**المميزات**:
- ✅ عرض المناقشات المعلقة لمشاريع المشرف فقط
- ✅ نفس التصميم والوظائف مثل widget رئيس القسم
- ✅ تصفية تلقائية بناءً على `supervisedProjects`

## كيفية الاستخدام

### لرئيس القسم:
1. افتح الداشبورد - ستجد widget "المناقشات المعلقة" في الصف الثاني
2. اضغط على "عرض الكل" للانتقال إلى صفحة المناقشات المعلقة
3. اضغط على "عرض والاعتماد" لأي مناقشة لاعتمادها

### للمشرف:
1. افتح الداشبورد - ستجد widget "المناقشات المعلقة" في الصف الثاني
2. Widget يعرض فقط المناقشات المعلقة لمشاريعك
3. اضغط على "عرض الكل" للانتقال إلى صفحة المشاريع

## الإشعارات

عند اقتراح موعد مناقشة، يتم إرسال إشعارات إلى:
1. ✅ أعضاء الفريق (الطلاب)
2. ✅ أعضاء اللجنة (رئيس اللجنة + الأعضاء)
3. ✅ رئيس القسم (جديد)
4. ✅ المشرف (جديد)

جميع الإشعارات:
- ✅ محفوظة في قاعدة البيانات
- ✅ مرسلة عبر SignalR (real-time)
- ✅ تظهر في Navbar (جرس الإشعارات)
- ✅ تظهر في صفحة الإشعارات

## ملاحظات مهمة

1. **تصفية المناقشات**: رئيس القسم يرى فقط مناقشات قسمه تلقائياً
2. **إشعارات المشرف**: المشرف يستلم إشعار فقط إذا كان المشروع له مشرف
3. **Widget في الداشبورد**: Widgets تظهر فقط إذا كانت هناك مناقشات معلقة
4. **التصميم**: جميع الواجهات متجاوبة (responsive) وتدعم RTL

