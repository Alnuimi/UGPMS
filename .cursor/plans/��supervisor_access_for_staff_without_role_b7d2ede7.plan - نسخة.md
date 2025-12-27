---
name: Supervisor Access for Staff Without Role
overview: تعديل واجهة المشرف للسماح لأي Staff (حتى بدون دور Supervisor) بالوصول لعرض طلبات الإشراف المعلقة عليه، مع الحفاظ على الأمان
todos:
  - id: sidebar-permission
    content: تغيير Sidebar للتحقق من Permission بدلاً من Role
    status: completed
  - id: route-permission
    content: تغيير Route protection للتحقق من Permission بدلاً من Role
    status: completed
  - id: optional-page-improvement
    content: تحسين رسائل الخطأ في SupervisorProjectsPage (اختياري)
    status: completed
---

# خطة تعديل واجهة المشرف للسماح لجميع Staff بالوصول

## المشكلة الحالية
- الصفحة تتحقق من `requiredRole="Supervisor"` في Route و Sidebar
- المشرف المقترح لا يملك دور "Supervisor" بعد (يُمنح فقط عند الموافقة)
- لذلك لا يمكنه الوصول للصفحة لمراجعة طلبات الإشراف

## الحل المقترح
التحقق من أن المستخدم هو **Staff** وله **StaffId** بدلاً من التحقق من دور "Supervisor".

## التعديلات المطلوبة

### 1. Frontend - Sidebar
**الملف**: `frontend/src/components/Layout/Sidebar.tsx`

**التعديل**:
- تغيير التحقق من `role: 'Supervisor'` إلى `permission: 'UniversityStaff.Read'` (أو استخدام custom check)
- أو إضافة custom filter في `filteredMenuItems` للتحقق من `userType === 'Staff'` ووجود `StaffId`

**الخيار الأفضل**: استخدام `permission: 'UniversityStaff.Read'` لأن جميع Staff لديهم هذا Permission

### 2. Frontend - Route Protection
**الملف**: `frontend/src/App.tsx`

**التعديل**:
- تغيير `requiredRole="Supervisor"` إلى `requiredPermission="UniversityStaff.Read"`
- أو إضافة custom check في ProtectedRoute

**الخيار الأفضل**: استخدام `requiredPermission="UniversityStaff.Read"`

### 3. Frontend - SupervisorProjectsPage
**الملف**: `frontend/src/pages/Supervisor/SupervisorProjectsPage.tsx`

**التحسينات**:
- إضافة تحقق إضافي: إذا لم يكن لديه StaffId، عرض رسالة توضيحية
- الرسالة الحالية موجودة لكن يمكن تحسينها

### 4. Backend - Controller Authorization (اختياري)
**الملف**: `src/Sila.Api/Controllers/GraduationProjectsController.cs`

**التحسين**:
- إضافة Authorization attribute للتحقق من أن المستخدم هو Staff
- أو التحقق من أن `supervisorStaffId` في الـ endpoint يطابق StaffId من JWT Token

## الملفات المطلوب تعديلها

1. `frontend/src/components/Layout/Sidebar.tsx` - تغيير التحقق من Role إلى Permission
2. `frontend/src/App.tsx` - تغيير Route protection من Role إلى Permission
3. `frontend/src/pages/Supervisor/SupervisorProjectsPage.tsx` - تحسين رسالة الخطأ (اختياري)

## الأمان

### Frontend
- التحقق من Permission `UniversityStaff.Read` (جميع Staff لديهم هذا)
- التحقق من وجود StaffId في الصفحة نفسها
- Query يعمل بناءً على StaffId فقط

### Backend (اختياري - للتحسين المستقبلي)
- التحقق من أن `supervisorStaffId` في Request يطابق StaffId من JWT Token
- منع المستخدم من رؤية مشاريع مشرفين آخرين

## المزايا

1. **بساطة**: لا يحتاج تغييرات في قاعدة البيانات
2. **مرونة**: أي Staff يمكنه الوصول
3. **أمان**: التحقق من StaffId يضمن أن المستخدم يرى فقط مشاريعه
4. **توافق**: يعمل مع النظام الحالي بدون كسر

## التسلسل الزمني

1. تعديل Sidebar - تغيير Role إلى Permission
2. تعديل Route - تغيير Role إلى Permission  
3. (اختياري) تحسين رسائل الخطأ في الصفحة
4. (اختياري) إضافة Authorization في Backend Controller

## ملاحظات

- Query الحالي آمن لأنه يعمل بناءً على StaffId فقط
- المستخدم يرى فقط المشاريع التي تم اقتراحه كمشرف عليها
- بعد الموافقة، يُمنح دور "Supervisor" تلقائياً