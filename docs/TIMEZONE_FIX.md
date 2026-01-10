# إصلاح مشكلة اختلاف التوقيت - Timezone Fix

**Date**: 2026-01-06  
**Status**: ✅ **FIXED**

---

## 📋 المشكلة

عندما يريد الطالب اختيار قاعة في تحديد موعد المناقشة، لا تظهر القاعات بسبب مشكلة في اختلاف التوقيت (Timezone).

---

## 🔍 تحليل المشكلة

### المشكلة الرئيسية: تحويل Timezone في Frontend

**المنطق القديم**:
```typescript
const dateTime = new Date(`${discussionDate}T${discussionTime}`).toISOString()
```

**المشكلة**:
1. `new Date("2026-01-06T14:00")` بدون timezone يعتبره JavaScript **local time**
2. `toISOString()` يحوله إلى **UTC**
3. إذا كان المستخدم في timezone +3 (مثل السعودية):
   - المستخدم يختار: `14:00` (local time)
   - JavaScript يحوله إلى: `11:00 UTC`
   - Backend يستقبل: `11:00 UTC` بدلاً من `14:00`
   - المقارنة مع `AvailableFrom` و `AvailableTo` تفشل!

### مثال على المشكلة:
- **المستخدم في السعودية (UTC+3)**:
  - يختار: `2026-01-06 14:00`
  - Frontend يرسل: `2026-01-06T11:00:00.000Z` (UTC)
  - Backend يستقبل: `11:00 UTC` = `14:00` local time ✅
  - **لكن**: إذا كانت القاعة متاحة من `08:00` إلى `17:00` (local time)
  - المقارنة: `11:00 UTC` vs `08:00` (local) ❌ **خطأ!**

---

## ✅ الحل المطبق

### 1. Frontend: إرسال DateTime بدون timezone

**قبل**:
```typescript
const dateTime = new Date(`${discussionDate}T${discussionTime}`).toISOString()
// ينتج: "2026-01-06T11:00:00.000Z" (UTC)
```

**بعد**:
```typescript
const dateTime = `${discussionDate}T${discussionTime}:00`
// ينتج: "2026-01-06T14:00:00" (بدون timezone)
```

### 2. Backend: معالجة Timezone بشكل صحيح

تم تعديل `GetAvailableRoomsAsync` في `RoomRepository.cs`:

```csharp
// Ensure we work with local time (not UTC) for time comparisons
var localDateTime = dateTime.Kind == DateTimeKind.Utc 
    ? dateTime.ToLocalTime() 
    : dateTime;

var time = TimeOnly.FromDateTime(localDateTime);
```

**المنطق الجديد**:
- إذا كان DateTime في UTC، يتم تحويله إلى local time
- إذا كان DateTime في local time، يُستخدم كما هو
- جميع المقارنات تتم في نفس timezone

### 3. إصلاح المقارنات

تم إصلاح جميع المقارنات في:
- `GetAvailableRoomsAsync` - للتحقق من توفر القاعات
- `IsRoomAvailableAsync` - للتحقق من توفر قاعة محددة
- `CheckCommitteeAvailabilityQueryHandler` - للتحقق من توفر أعضاء اللجنة

---

## 📝 التغييرات المطبقة

### Frontend:
1. ✅ `ProposeDiscussionModal.tsx` - إزالة `toISOString()` من 3 أماكن
2. ✅ إرسال DateTime كـ string بدون timezone: `"YYYY-MM-DDTHH:mm:ss"`

### Backend:
1. ✅ `RoomRepository.GetAvailableRoomsAsync` - تحويل UTC إلى local time
2. ✅ `RoomRepository.IsRoomAvailableAsync` - تحويل UTC إلى local time
3. ✅ `CheckCommitteeAvailabilityQueryHandler` - تحويل UTC إلى local time في المقارنات

---

## 🧪 أمثلة

### مثال 1: بدون timezone conversion
- **المستخدم يختار**: `2026-01-06 14:00`
- **Frontend يرسل**: `"2026-01-06T14:00:00"` (بدون timezone)
- **Backend يستقبل**: `2026-01-06 14:00` (local time)
- **القاعة متاحة من**: `08:00` إلى `17:00`
- **النتيجة**: ✅ **تظهر** (14:00 ضمن النطاق)

### مثال 2: مع timezone conversion (القديم - خطأ)
- **المستخدم يختار**: `2026-01-06 14:00` (Saudi time, UTC+3)
- **Frontend يرسل**: `"2026-01-06T11:00:00.000Z"` (UTC)
- **Backend يستقبل**: `2026-01-06 11:00` (UTC)
- **القاعة متاحة من**: `08:00` إلى `17:00` (local time)
- **النتيجة**: ❌ **لا تظهر** (11:00 UTC != 14:00 local)

---

## ⚠️ ملاحظات مهمة

1. **ASP.NET Core DateTime Parsing**: 
   - عندما يستقبل DateTime من query string بدون timezone، يعتبره **local time**
   - هذا صحيح لأن الوقت المحدد من قبل المستخدم هو local time

2. **Database Storage**:
   - DateTime في Database يُخزن عادة كـ UTC
   - عند القراءة، يجب تحويله إلى local time للمقارنة

3. **Best Practice**:
   - إرسال DateTime بدون timezone من Frontend (local time)
   - معالجة timezone في Backend عند الحاجة
   - استخدام UTC في Database

---

**Last Updated**: 2026-01-06

