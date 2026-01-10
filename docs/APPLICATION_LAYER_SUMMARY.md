# Application Layer Summary - Discussion System

**Date**: 2026-01-06  
**Status**: ✅ **COMPLETED**

---

## 📋 Commands Created

### 1. ProposeDiscussionCommand
**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ProposeDiscussion/`

**Purpose**: اقتراح موعد مناقشة جديد للمشروع

**Handler Features**:
- ✅ التحقق من وجود المشروع
- ✅ التحقق من وجود الرئيس وأعضاء اللجنة
- ✅ التحقق من توافر القاعة (إن وجدت)
- ✅ التحقق من سعة القاعة
- ✅ إنشاء DiscussionCommittee بحالة Proposed
- ✅ الانتقال التلقائي إلى PendingDepartmentReview
- ✅ إرسال إشعارات للفريق واللجنة

**Validation Rules**:
- ProjectId مطلوب
- DiscussionDate يجب أن يكون في المستقبل
- ChairpersonId مطلوب
- يجب أن يكون هناك 2-5 أعضاء
- الرئيس لا يمكن أن يكون في قائمة الأعضاء

---

### 2. ApproveDiscussionCommand
**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ApproveDiscussion/`

**Purpose**: اعتماد موعد المناقشة من قبل رئيس القسم

**Handler Features**:
- ✅ التحقق من وجود المشروع واللجنة
- ✅ اعتماد المناقشة (تغيير Status إلى Approved)
- ✅ إرسال إشعارات للفريق واللجنة

**Validation Rules**:
- ProjectId مطلوب
- DiscussionId مطلوب
- ApprovedBy مطلوب

---

### 3. ChangeDiscussionCommand
**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ChangeDiscussion/`

**Purpose**: تغيير موعد/لجنة/قاعة المناقشة

**Handler Features**:
- ✅ التحقق من الحاجة لموافقة (قبل 7 أيام)
- ✅ التحقق من توافر القاعة الجديدة (إن وجدت)
- ✅ التحقق من وجود الرئيس الجديد (إن وجد)
- ✅ التحقق من وجود الأعضاء الجدد (إن وجدوا)
- ✅ تحديث المناقشة
- ✅ إرسال إشعارات

**Validation Rules**:
- ProjectId مطلوب
- DiscussionId مطلوب
- ChangedBy مطلوب
- NewDate (إن وجد) يجب أن يكون في المستقبل
- NewMemberIds (إن وجد) يجب أن يكون 2-5 أعضاء

**Business Rules**:
- قبل 7 أيام: مسموح بدون موافقة
- قبل 3-7 أيام: يحتاج موافقة رئيس القسم + سبب
- قبل أقل من 3 أيام: غير مسموح إلا في حالات استثنائية

---

### 4. CancelDiscussionCommand
**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Commands/CancelDiscussion/`

**Purpose**: إلغاء موعد المناقشة

**Handler Features**:
- ✅ التحقق من الحاجة لموافقة (قبل 14 يوم)
- ✅ إلغاء المناقشة (تغيير Status إلى Cancelled)
- ✅ حفظ سبب الإلغاء
- ✅ إرسال إشعارات

**Validation Rules**:
- ProjectId مطلوب
- DiscussionId مطلوب
- CancelledBy مطلوب
- Reason (اختياري، لكن مطلوب إذا كان قبل 14 يوم)

**Business Rules**:
- قبل 14 يوم: مسموح بدون موافقة
- قبل 7-14 يوم: يحتاج موافقة رئيس القسم + سبب
- قبل أقل من 7 أيام: غير مسموح إلا في حالات استثنائية

---

## 📊 Queries Created

### 1. GetAvailableRoomsQuery
**Location**: `src/Sila.Application/Features/Projects/Rooms/Queries/GetAvailableRooms/`

**Purpose**: الحصول على القاعات المتاحة

**Features**:
- ✅ فلترة حسب التاريخ والوقت
- ✅ فلترة حسب السعة الدنيا
- ✅ فلترة حسب الحالة (نشطة فقط)
- ✅ استبعاد القاعات المحجوزة في نفس الوقت

**Parameters**:
- `DateTime?` - التاريخ والوقت المطلوب (اختياري)
- `MinimumCapacity?` - السعة الدنيا (اختياري)
- `ActiveOnly` - القاعات النشطة فقط (افتراضي: true)

---

### 2. CheckCommitteeAvailabilityQuery
**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Queries/CheckCommitteeAvailability/`

**Purpose**: التحقق من توافر أعضاء اللجنة في تاريخ معين

**Features**:
- ✅ فحص جميع المناقشات الموجودة
- ✅ التحقق من تعارض المواعيد
- ✅ إرجاع قائمة بالأعضاء غير المتاحين

**Returns**:
- `IsAvailable` - هل جميع الأعضاء متاحون
- `UnavailableMembers` - قائمة بالأعضاء غير المتاحين
- `Message` - رسالة توضيحية

---

### 3. GetPendingDiscussionsQuery
**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Queries/GetPendingDiscussions/`

**Purpose**: الحصول على جميع المناقشات المعلقة للمراجعة

**Features**:
- ✅ فلترة حسب القسم (اختياري)
- ✅ جلب معلومات الرئيس
- ✅ جلب معلومات القاعة
- ✅ جلب معلومات من اقترح الموعد

**Parameters**:
- `DepartmentId?` - فلترة حسب القسم (اختياري)

---

## 📦 DTOs Updated

### DiscussionCommitteeDto
تم تحديث DTO لإضافة الحقول الجديدة:
- `Status` - حالة المناقشة
- `RoomId` - معرف القاعة
- `RoomName` - اسم القاعة
- `ProposedBy` - من اقترح الموعد
- `ApprovedBy` - من اعتمد الموعد
- `ApprovedAt` - تاريخ الاعتماد
- `CancellationReason` - سبب الإلغاء
- `ChangedBy` - من غيّر الموعد
- `ChangedAt` - تاريخ التغيير

### RoomDto (جديد)
- `Id` - معرف القاعة
- `Name` - اسم القاعة
- `Location` - موقع القاعة
- `Capacity` - السعة
- `AvailableFrom` - متاحة من
- `AvailableTo` - متاحة إلى
- `IsActive` - نشطة

---

## ✅ Definition of Done

- [x] جميع Commands منفذة مع Validators
- [x] جميع Command Handlers منفذة
- [x] جميع Queries منفذة
- [x] جميع Query Handlers منفذة
- [x] DTOs محدثة
- [x] البناء ناجح بدون أخطاء
- [ ] Unit Tests (معلق - سيتم لاحقاً)
- [ ] Integration Tests (معلق - سيتم لاحقاً)

---

## 🔄 Next Steps

1. **API Layer**: إنشاء Controllers و Endpoints
2. **Frontend**: إنشاء الصفحات والـ Modals
3. **Testing**: Unit Tests و Integration Tests
4. **Background Service**: DiscussionReminderService

---

**Created**: 2026-01-06  
**Last Updated**: 2026-01-06

