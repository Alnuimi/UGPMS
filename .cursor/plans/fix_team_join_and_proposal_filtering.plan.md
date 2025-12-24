# خطة إصلاح الانضمام إلى فريق وفلترة الاقتراحات الخاصة

## المشاكل المحددة

### 1. الانضمام إلى فريق

- `CreateJoinRequestCommand` يحتاج `StudentId` من request body - يجب استخراجه من JWT token
- `AcceptInvitationCommand` يحتاج `StudentId` من request body - يجب استخراجه من JWT token
- `CreateJoinRequestCommand` يستخدم `JoinLink` لكن لا يتحقق من أن `TeamId` يطابق الفريق الموجود في الرابط

### 2. فلترة الاقتراحات الخاصة

- `GetAllProposalsQuery` يعرض جميع الاقتراحات بدون فلترة
- الاقتراحات الخاصة (TeamSpecific) يجب أن تظهر فقط للطلاب الذين هم أعضاء في الفريق المرتبط بالاقتراح
- الاقتراحات العامة (General) يجب أن تظهر للجميع

## الحلول المطلوبة

### 1. تعديل CreateJoinRequestCommand

**الملف:** `src/Sila.Application/Features/Projects/Teams/Commands/CreateJoinRequest/CreateJoinRequestCommand.cs`

- إزالة `StudentId` من Command (سيتم استخراجه من JWT token في Controller)

**الملف:** `src/Sila.Application/Features/Projects/Teams/Commands/CreateJoinRequest/CreateJoinRequestCommandHandler.cs`

- التحقق من أن `TeamId` في Command يطابق الفريق الموجود في `JoinLink`
- إزالة التحقق من `StudentId` في Handler (سيتم التحقق في Controller)

**الملف:** `src/Sila.Api/Controllers/TeamsController.cs`

- استخراج `StudentId` من JWT token في endpoint `CreateJoinRequest`
- تعيين `StudentId` في Command تلقائياً
- إضافة `[Authorize]` attribute

### 2. تعديل AcceptInvitationCommand

**الملف:** `src/Sila.Application/Features/Projects/Teams/Commands/AcceptInvitation/AcceptInvitationCommand.cs`

- إزالة `StudentId` من Command (سيتم استخراجه من JWT token في Controller)

**الملف:** `src/Sila.Application/Features/Projects/Teams/Commands/AcceptInvitation/AcceptInvitationCommandHandler.cs`

- إزالة التحقق من `StudentId` في Handler (سيتم التحقق في Controller)

**الملف:** `src/Sila.Api/Controllers/TeamsController.cs`

- استخراج `StudentId` من JWT token في endpoint `AcceptInvitation`
- تعيين `StudentId` في Command تلقائياً
- إضافة `[Authorize]` attribute

### 3. تعديل GetAllProposalsQuery لفلترة الاقتراحات الخاصة

**الملف:** `src/Sila.Application/Features/Projects/ProjectProposals/Queries/GetAllProposals/GetAllProposalsQuery.cs`

- إضافة `StudentId?` property (اختياري - سيتم استخراجه من JWT token في Controller)

**الملف:** `src/Sila.Application/Features/Projects/ProjectProposals/Queries/GetAllProposals/GetAllProposalsQueryHandler.cs`

- إضافة منطق فلترة:
- إذا كان `StudentId` موجوداً:
    - عرض جميع الاقتراحات العامة (General)
    - عرض الاقتراحات الخاصة (TeamSpecific) فقط إذا كان الطالب عضو في الفريق المرتبط (`AssignedTeamId`)
- إذا لم يكن `StudentId` موجوداً (مستخدم غير طالب):
    - عرض جميع الاقتراحات العامة فقط

**الملف:** `src/Sila.Api/Controllers/ProjectProposalsController.cs`

- استخراج `StudentId` من JWT token في endpoint `GetAll`
- تعيين `StudentId` في Query تلقائياً
- إضافة `[Authorize]` attribute (اختياري - يمكن أن يكون public للاقتراحات العامة)

### 4. تحديث Frontend

**الملف:** `frontend/src/services/teamsService.ts`

- إزالة `studentId` من `createJoinRequest` request
- إزالة `studentId` من `acceptInvitation` request

**الملف:** `frontend/src/types/team.ts`

- إزالة `studentId` من `CreateJoinRequestRequest`
- إزالة `studentId` من `AcceptInvitationRequest`

## خطوات التنفيذ

1. تعديل `CreateJoinRequestCommand` و Handler
2. تعديل `AcceptInvitationCommand` و Handler
3. تعديل `TeamsController` endpoints
4. تعديل `GetAllProposalsQuery` و Handler
5. تعديل `ProjectProposalsController` endpoint
6. تحديث Frontend services و types