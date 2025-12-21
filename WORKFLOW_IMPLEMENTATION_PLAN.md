# خطة تنفيذ دورة حياة المشروع الجديدة

## ✅ تم إنجازه:
1. تحديث ProposalStatus (إضافة: Selected, Submitted, UnderReview, Approved, Rejected)
2. تحديث ProjectStatus (إضافة: InProgress)
3. تحديث NotificationType (إضافة أنواع الإشعارات الجديدة)

## 📋 المطلوب تنفيذه:

### 1. Backend - Commands جديدة:
- [ ] `SubmitProposalToDepartmentHeadCommand` - تقديم الفكرة لرئيس القسم
- [ ] `ProposeSupervisorCommand` - اقتراح مشرف للفريق
- [ ] `ApproveProposalCommand` - موافقة رئيس القسم على الفكرة
- [ ] `RejectProposalCommand` - رفض رئيس القسم للفكرة
- [ ] `ApproveSupervisionCommand` - موافقة المشرف على الإشراف
- [ ] `RejectSupervisionCommand` - رفض المشرف للإشراف
- [ ] `ChangeSupervisorCommand` - تغيير المشرف من قبل رئيس القسم
- [ ] `StartProjectCommand` - بدء المشروع بعد الموافقة النهائية
- [ ] `ScheduleDiscussionCommand` - تحديد موعد المناقشة

### 2. Backend - Methods في Entities:
- [ ] إضافة methods في `ProjectProposal`:
  - `Select()` - اختيار الاقتراح من قبل فريق
  - `SubmitToDepartmentHead()` - تقديم الفكرة لرئيس القسم
  - `Approve()` - موافقة رئيس القسم
  - `Reject()` - رفض رئيس القسم
  
- [ ] إضافة methods في `GraduationProject`:
  - `ProposeSupervisor()` - اقتراح مشرف
  - `ApproveSupervisor()` - موافقة المشرف
  - `RejectSupervisor()` - رفض المشرف
  - `Start()` - بدء المشروع
  - `ScheduleDiscussion()` - تحديد موعد المناقشة

### 3. Backend - Queries جديدة:
- [ ] `GetProposalsByDepartmentQuery` - الحصول على المقترحات حسب القسم
- [ ] `GetProjectsPendingSupervisorApprovalQuery` - المشاريع في انتظار موافقة المشرف
- [ ] `GetProjectsPendingDepartmentHeadApprovalQuery` - المشاريع في انتظار موافقة رئيس القسم

### 4. Backend - Notifications:
- [ ] إضافة منطق إنشاء الإشعارات في كل Command
- [ ] إشعار للمشرف بطلب الإشراف
- [ ] إشعار لرئيس القسم بموافقة/رفض المشرف
- [ ] إشعار للفريق بقبول/رفض الفكرة
- [ ] إشعارات أخرى حسب الـ workflow

### 5. Frontend - تحديث ProjectLifecyclePage:
- [ ] إعادة تصميم المراحل حسب الـ workflow الجديد
- [ ] إضافة مرحلة: تسجيل الدخول
- [ ] إضافة مرحلة: تشكيل/إدارة الفريق
- [ ] إضافة مرحلة: اختيار المشروع المقترح
- [ ] إضافة مرحلة: تقديم الفكرة لرئيس القسم
- [ ] إضافة مرحلة: اقتراح المشرف
- [ ] إضافة مرحلة: موافقة/رفض رئيس القسم
- [ ] إضافة مرحلة: موافقة/رفض المشرف
- [ ] إضافة مرحلة: بدء العمل على المشروع
- [ ] إضافة مرحلة: رفع التسليمات
- [ ] إضافة مرحلة: تحديد موعد المناقشة

### 6. Frontend - Components جديدة:
- [ ] `ProposeSupervisorModal` - اقتراح مشرف
- [ ] `DepartmentHeadApprovalModal` - موافقة/رفض رئيس القسم
- [ ] `SupervisorApprovalModal` - موافقة/رفض المشرف
- [ ] `ScheduleDiscussionModal` - تحديد موعد المناقشة

### 7. Database Migration:
- [ ] إنشاء migration لتحديث الحالات الجديدة

## 📝 ملاحظات:
- يجب التأكد من أن كل Command يرسل الإشعارات المناسبة
- يجب التحقق من الصلاحيات في كل Command
- يجب إضافة Validators لكل Command
- يجب تحديث Frontend types لتعكس الحالات الجديدة
