# الصلاحيات الجديدة لنظام المناقشة - Permissions Documentation

**Date**: 2026-01-06  
**Status**: ✅ **COMPLETED**

---

## 📋 نظرة عامة

هذا المستند يوثق الصلاحيات الجديدة التي تم إضافتها لنظام مناقشة مشاريع التخرج وتوزيعها على الأدوار المختلفة.

---

## 🔐 الصلاحيات الجديدة

### 1. صلاحيات المناقشة (Discussion Permissions)

#### `Projects.ProposeDiscussion`
- **الاسم العربي**: اقتراح موعد المناقشة
- **الفئة**: Projects
- **الوصف**: صلاحية اقتراح موعد مناقشة لمشروع تخرج
- **المستخدمون**:
  - ✅ Student
  - ✅ Supervisor
  - ✅ DepartmentHead
  - ✅ Admin

#### `Projects.ApproveDiscussion`
- **الاسم العربي**: اعتماد موعد المناقشة
- **الفئة**: Projects
- **الوصف**: صلاحية اعتماد موعد مناقشة (لرئيس القسم فقط)
- **المستخدمون**:
  - ✅ DepartmentHead
  - ✅ Admin

#### `Projects.ChangeDiscussion`
- **الاسم العربي**: تغيير موعد المناقشة
- **الفئة**: Projects
- **الوصف**: صلاحية تغيير موعد/تفاصيل مناقشة
- **المستخدمون**:
  - ✅ Student
  - ✅ Supervisor
  - ✅ DepartmentHead
  - ✅ Admin

#### `Projects.CancelDiscussion`
- **الاسم العربي**: إلغاء موعد المناقشة
- **الفئة**: Projects
- **الوصف**: صلاحية إلغاء مناقشة
- **المستخدمون**:
  - ✅ Student
  - ✅ Supervisor
  - ✅ DepartmentHead
  - ✅ Admin

#### `Projects.ReadPendingDiscussions`
- **الاسم العربي**: قراءة المناقشات المعلقة
- **الفئة**: Projects
- **الوصف**: صلاحية قراءة المناقشات المعلقة للمراجعة
- **المستخدمون**:
  - ✅ DepartmentHead
  - ✅ Admin

#### `Projects.CheckAvailability`
- **الاسم العربي**: التحقق من توافر أعضاء اللجنة
- **الفئة**: Projects
- **الوصف**: صلاحية التحقق من توافر أعضاء اللجنة في تاريخ معين
- **المستخدمون**:
  - ✅ Student
  - ✅ Supervisor
  - ✅ DepartmentHead
  - ✅ Admin

### 2. صلاحيات القاعات (Rooms Permissions)

#### `Rooms.Create`
- **الاسم العربي**: إنشاء قاعة
- **الفئة**: Facilities
- **الوصف**: صلاحية إنشاء قاعة جديدة
- **المستخدمون**:
  - ✅ DepartmentHead
  - ✅ Admin

#### `Rooms.Read`
- **الاسم العربي**: قراءة القاعات
- **الفئة**: Facilities
- **الوصف**: صلاحية قراءة القاعات المتاحة
- **المستخدمون**:
  - ✅ Student
  - ✅ Supervisor
  - ✅ DepartmentHead
  - ✅ CommitteeMember
  - ✅ Admin

#### `Rooms.Update`
- **الاسم العربي**: تحديث قاعة
- **الفئة**: Facilities
- **الوصف**: صلاحية تحديث معلومات قاعة
- **المستخدمون**:
  - ✅ DepartmentHead
  - ✅ Admin

#### `Rooms.Delete`
- **الاسم العربي**: حذف قاعة
- **الفئة**: Facilities
- **الوصف**: صلاحية حذف قاعة
- **المستخدمون**:
  - ✅ DepartmentHead
  - ✅ Admin

---

## 👥 توزيع الصلاحيات على الأدوار

### Admin
- **جميع الصلاحيات**: ✅ (يتم التحقق من ذلك تلقائياً في `PermissionService`)

### Student
- ✅ `Projects.ProposeDiscussion` - اقتراح مناقشة لمشاريعهم
- ✅ `Projects.ChangeDiscussion` - تغيير مناقشة مشاريعهم
- ✅ `Projects.CancelDiscussion` - إلغاء مناقشة مشاريعهم
- ✅ `Projects.CheckAvailability` - التحقق من توافر اللجنة
- ✅ `Rooms.Read` - قراءة القاعات المتاحة

### Supervisor
- ✅ `Projects.ProposeDiscussion` - اقتراح مناقشة للمشاريع المشرف عليها
- ✅ `Projects.ChangeDiscussion` - تغيير مناقشة المشاريع المشرف عليها
- ✅ `Projects.CancelDiscussion` - إلغاء مناقشة المشاريع المشرف عليها
- ✅ `Projects.CheckAvailability` - التحقق من توافر اللجنة
- ✅ `Rooms.Read` - قراءة القاعات المتاحة

### DepartmentHead
- ✅ `Projects.ProposeDiscussion` - اقتراح مناقشة لأي مشروع في القسم
- ✅ `Projects.ApproveDiscussion` - **اعتماد المناقشات** (مهم جداً)
- ✅ `Projects.ChangeDiscussion` - تغيير مناقشة أي مشروع في القسم
- ✅ `Projects.CancelDiscussion` - إلغاء مناقشة أي مشروع في القسم
- ✅ `Projects.ReadPendingDiscussions` - **قراءة المناقشات المعلقة** (مهم جداً)
- ✅ `Projects.CheckAvailability` - التحقق من توافر اللجنة
- ✅ `Rooms.Create` - إنشاء قاعات جديدة
- ✅ `Rooms.Read` - قراءة القاعات
- ✅ `Rooms.Update` - تحديث القاعات
- ✅ `Rooms.Delete` - حذف القاعات

### CommitteeMember
- ✅ `Rooms.Read` - قراءة القاعات المتاحة
- ❌ لا توجد صلاحيات أخرى متعلقة بالمناقشة (يقرأ فقط)

---

## 📊 جدول التوزيع الكامل

| الصلاحية | Student | Supervisor | DepartmentHead | CommitteeMember | Admin |
|----------|---------|------------|----------------|-----------------|-------|
| `Projects.ProposeDiscussion` | ✅ | ✅ | ✅ | ❌ | ✅ |
| `Projects.ApproveDiscussion` | ❌ | ❌ | ✅ | ❌ | ✅ |
| `Projects.ChangeDiscussion` | ✅ | ✅ | ✅ | ❌ | ✅ |
| `Projects.CancelDiscussion` | ✅ | ✅ | ✅ | ❌ | ✅ |
| `Projects.ReadPendingDiscussions` | ❌ | ❌ | ✅ | ❌ | ✅ |
| `Projects.CheckAvailability` | ✅ | ✅ | ✅ | ❌ | ✅ |
| `Rooms.Create` | ❌ | ❌ | ✅ | ❌ | ✅ |
| `Rooms.Read` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `Rooms.Update` | ❌ | ❌ | ✅ | ❌ | ✅ |
| `Rooms.Delete` | ❌ | ❌ | ✅ | ❌ | ✅ |

---

## 🔄 التحديثات المطلوبة

### 1. ملف `permissions.json`
تم إضافة الصلاحيات التالية:
- `Projects.ProposeDiscussion`
- `Projects.ApproveDiscussion`
- `Projects.ChangeDiscussion`
- `Projects.CancelDiscussion`
- `Projects.ReadPendingDiscussions`
- `Projects.CheckAvailability`
- `Rooms.Create`
- `Rooms.Read`
- `Rooms.Update`
- `Rooms.Delete`

### 2. ملف `rolePermissions.json`
تم تحديث توزيع الصلاحيات على الأدوار حسب الجدول أعلاه.

---

## ⚠️ ملاحظات مهمة

1. **Admin Role**: لديه جميع الصلاحيات تلقائياً (يتم التحقق من ذلك في `PermissionService`)

2. **DepartmentHead**: لديه صلاحيات كاملة لإدارة المناقشات في القسم:
   - يمكنه اعتماد/رفض المناقشات المعلقة
   - يمكنه إدارة القاعات (إنشاء، تحديث، حذف)

3. **Student & Supervisor**: يمكنهم اقتراح وتغيير وإلغاء المناقشات للمشاريع الخاصة بهم/المشرف عليها فقط

4. **CommitteeMember**: يقرأ فقط (لا يمكنه إجراء أي تعديلات)

---

## 🚀 التطبيق

بعد تحديث ملفات التهيئة، يجب:
1. تشغيل Database Seeder لإضافة الصلاحيات الجديدة
2. تحديث توزيع الصلاحيات على الأدوار الموجودة
3. التأكد من أن المستخدمين الحاليين لديهم الصلاحيات المطلوبة

---

**Last Updated**: 2026-01-06

