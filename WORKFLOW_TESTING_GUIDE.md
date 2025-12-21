# دليل اختبار دورة حياة المشروع - Workflow Testing Guide

## 📋 متطلبات ما قبل الاختبار

### 1. إعداد قاعدة البيانات
```bash
# تأكد من أن قاعدة البيانات محدثة
cd src/Sila.Infrastructure
dotnet ef database update --startup-project ../Sila.Api
```

### 2. تشغيل Backend API
```bash
cd src/Sila.Api
dotnet run
```
- API سيعمل على: `http://localhost:5165` (أو حسب launchSettings.json)
- Swagger UI: `http://localhost:5165/swagger`

### 3. تشغيل Frontend
```bash
cd frontend
npm install  # إذا لم يتم التثبيت بعد
npm run dev
```
- Frontend سيعمل على: `http://localhost:3000` أو `http://localhost:5173`

### 4. بيانات الاختبار المطلوبة

#### إنشاء مستخدمين للاختبار:
1. **طالب (Student)**
2. **رئيس قسم (DepartmentHead)**
3. **مشرف (Supervisor)**

يمكن استخدام `/api/Setup/create-admin` لإنشاء Admin أولاً، ثم إنشاء المستخدمين الآخرين.

---

## 🧪 سيناريوهات الاختبار

### السيناريو 1: دورة حياة مشروع كاملة (Happy Path)

#### الخطوة 1: تسجيل الدخول كطالب
```http
POST /api/Auth/login
Content-Type: application/json

{
  "email": "student@test.com",
  "password": "Password123!"
}
```

**النتيجة المتوقعة:**
- Status: 200 OK
- Response يحتوي على `accessToken` و `refreshToken`
- حفظ Token للاستخدام في الطلبات التالية

---

#### الخطوة 2: إنشاء اقتراح مشروع (Proposal)
```http
POST /api/ProjectProposals/general
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "نظام إدارة مشاريع التخرج",
  "description": "نظام شامل لإدارة مشاريع التخرج من البداية حتى الإكمال",
  "proposedByStaffId": "{staffId}"
}
```

**النتيجة المتوقعة:**
- Status: 201 Created
- Response يحتوي على `proposalId`
- Proposal Status: `Active`

**التحقق في Frontend:**
- انتقل إلى `/project-lifecycle`
- المرحلة 1 (الاقتراح) يجب أن تظهر كـ "completed"
- الاقتراح يجب أن يظهر في القائمة

---

#### الخطوة 3: إنشاء فريق (Team)
```http
POST /api/Teams
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "فريق التطوير",
  "leaderId": "{studentId}",
  "maxMembers": 4
}
```

**النتيجة المتوقعة:**
- Status: 201 Created
- Response يحتوي على `teamId` و `joinLink`

**التحقق في Frontend:**
- المرحلة 2 (تشكيل الفريق) يجب أن تظهر كـ "completed"
- الفريق يجب أن يظهر في القائمة

---

#### الخطوة 4: اختيار الاقتراح (Select Proposal)
```http
PUT /api/ProjectProposals/{proposalId}/select
Authorization: Bearer {token}
Content-Type: application/json

{
  "proposalId": "{proposalId}",
  "teamId": "{teamId}"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Proposal Status يجب أن يصبح: `Selected`

**التحقق في Frontend:**
- المرحلة 3 (اختيار المشروع) يجب أن تظهر كـ "completed"
- الاقتراح المختار يجب أن يظهر كـ "محدد"

---

#### الخطوة 5: تقديم الفكرة لرئيس القسم (Submit Proposal)
```http
POST /api/ProjectProposals/{proposalId}/submit
Authorization: Bearer {token}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Proposal Status يجب أن يصبح: `Submitted` ثم `UnderReview`
- إشعار يجب أن يُرسل لرئيس القسم

**التحقق:**
```http
GET /api/Notifications
Authorization: Bearer {departmentHeadToken}
```
- يجب أن يوجد إشعار من نوع `ProposalSubmitted`

**التحقق في Frontend:**
- المرحلة 4 (تقديم الفكرة) يجب أن تظهر كـ "completed"

---

#### الخطوة 6: موافقة رئيس القسم (Approve Proposal)
```http
POST /api/ProjectProposals/{proposalId}/approve
Authorization: Bearer {departmentHeadToken}
Content-Type: application/json

{
  "proposalId": "{proposalId}",
  "departmentHeadId": "{departmentHeadId}"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Proposal Status يجب أن يصبح: `Approved`
- إشعار يجب أن يُرسل لأعضاء الفريق

**التحقق:**
```http
GET /api/Notifications
Authorization: Bearer {studentToken}
```
- يجب أن يوجد إشعار من نوع `ProposalApproved`

**التحقق في Frontend:**
- المرحلة 6 (موافقة رئيس القسم) يجب أن تظهر كـ "completed"

---

#### الخطوة 7: إنشاء مشروع التخرج (Create Graduation Project)
```http
POST /api/GraduationProjects
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "نظام إدارة مشاريع التخرج",
  "description": "نظام شامل لإدارة مشاريع التخرج",
  "teamId": "{teamId}",
  "projectProposalId": "{proposalId}"
}
```

**النتيجة المتوقعة:**
- Status: 201 Created
- Response يحتوي على `projectId`
- Project Status: `Draft`

---

#### الخطوة 8: اقتراح المشرف (Propose Supervisor)
```http
POST /api/GraduationProjects/{projectId}/propose-supervisor
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "{projectId}",
  "supervisorStaffId": "{supervisorStaffId}"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Supervisor يجب أن يُضاف للمشروع
- إشعار يجب أن يُرسل لرئيس القسم والمشرف

**التحقق:**
```http
GET /api/GraduationProjects/{projectId}
Authorization: Bearer {token}
```
- `supervisors` يجب أن يحتوي على المشرف المقترح

**التحقق في Frontend:**
- المرحلة 5 (اقتراح المشرف) يجب أن تظهر كـ "completed"

---

#### الخطوة 9: موافقة المشرف (Approve Supervision)
```http
POST /api/GraduationProjects/{projectId}/approve-supervision
Authorization: Bearer {supervisorToken}
Content-Type: application/json

{
  "projectId": "{projectId}",
  "supervisorStaffId": "{supervisorStaffId}"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Supervisor Status يجب أن يصبح `Approved`
- إشعار يجب أن يُرسل لرئيس القسم

**التحقق في Frontend:**
- المرحلة 7 (موافقة المشرف) يجب أن تظهر كـ "completed"

---

#### الخطوة 10: بدء المشروع (Start Project)
```http
POST /api/GraduationProjects/{projectId}/start
Authorization: Bearer {departmentHeadToken}
Content-Type: application/json

{
  "projectId": "{projectId}",
  "departmentHeadId": "{departmentHeadId}"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Project Status يجب أن يصبح: `InProgress`
- إشعار يجب أن يُرسل لجميع أعضاء الفريق

**التحقق:**
```http
GET /api/GraduationProjects/{projectId}
Authorization: Bearer {token}
```
- `status` يجب أن يكون `InProgress`

**التحقق في Frontend:**
- المرحلة 8 (بدء المشروع) يجب أن تظهر كـ "completed"

---

#### الخطوة 11: تقديم تسليم (Submit Deliverable)
```http
POST /api/Deliverables
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "{projectId}",
  "title": "الوثائق الأولية",
  "description": "وثائق المشروع الأولية",
  "type": "Documentation",
  "submittedDate": "2024-12-18T10:00:00Z"
}
```

**النتيجة المتوقعة:**
- Status: 201 Created
- Response يحتوي على `deliverableId`

**التحقق في Frontend:**
- المرحلة 9 (تقديم التسليمات) يجب أن تظهر كـ "completed"

---

#### الخطوة 12: تقييم التسليم (Evaluate Deliverable)
```http
POST /api/Deliverables/{deliverableId}/evaluate
Authorization: Bearer {supervisorToken}
Content-Type: application/json

{
  "deliverableId": "{deliverableId}",
  "evaluatedBy": "{supervisorStaffId}",
  "score": 8.5,
  "comments": "عمل ممتاز، يحتاج تحسينات بسيطة"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content

**التحقق في Frontend:**
- المرحلة 10 (التقييم) يجب أن تظهر كـ "completed"

---

### السيناريو 2: رفض الاقتراح (Reject Proposal)

#### الخطوة 1-4: نفس الخطوات السابقة حتى تقديم الفكرة

#### الخطوة 5: رفض الاقتراح
```http
POST /api/ProjectProposals/{proposalId}/reject
Authorization: Bearer {departmentHeadToken}
Content-Type: application/json

{
  "proposalId": "{proposalId}",
  "departmentHeadId": "{departmentHeadId}",
  "reason": "الفكرة غير مناسبة للمتطلبات"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Proposal Status يجب أن يصبح: `Rejected`
- إشعار يجب أن يُرسل لأعضاء الفريق مع سبب الرفض

**التحقق:**
```http
GET /api/ProjectProposals/{proposalId}
Authorization: Bearer {token}
```
- `status` يجب أن يكون `Rejected`

---

### السيناريو 3: رفض الإشراف (Reject Supervision)

#### الخطوة 1-8: نفس الخطوات السابقة حتى اقتراح المشرف

#### الخطوة 9: رفض الإشراف
```http
POST /api/GraduationProjects/{projectId}/reject-supervision
Authorization: Bearer {supervisorToken}
Content-Type: application/json

{
  "projectId": "{projectId}",
  "supervisorStaffId": "{supervisorStaffId}",
  "reason": "لدي التزامات أخرى"
}
```

**النتيجة المتوقعة:**
- Status: 204 No Content
- Supervisor يجب أن يُزال من المشروع
- إشعار يجب أن يُرسل لرئيس القسم مع سبب الرفض

---

## 🔍 اختبارات Frontend

### 1. اختبار ProjectLifecyclePage

#### التحقق من العرض:
1. افتح `/project-lifecycle`
2. تحقق من وجود جميع المراحل الـ 12
3. تحقق من أن المراحل تظهر بالترتيب الصحيح
4. تحقق من أن الأيقونات والألوان صحيحة

#### التحقق من التفاعل:
1. انقر على كل مرحلة وتحقق من تغيير المحتوى
2. تحقق من أن الحالة (completed/active/pending) تعمل بشكل صحيح
3. تحقق من أن الأزرار تعمل (إنشاء، اختيار، إلخ)

#### التحقق من Modals:
1. **ProposeSupervisorModal**: 
   - افتح Modal
   - اختر مشرف
   - تحقق من الإرسال الناجح
   
2. **DepartmentHeadApprovalModal**:
   - افتح Modal
   - اختر موافقة أو رفض
   - أدخل سبب (في حالة الرفض)
   - تحقق من الإرسال الناجح

3. **SupervisorApprovalModal**:
   - افتح Modal
   - اختر موافقة أو رفض
   - تحقق من الإرسال الناجح

### 2. اختبار التحديثات الفورية

1. قم بإجراء تغيير في Backend (مثل موافقة على اقتراح)
2. تحقق من أن Frontend يتحدث تلقائياً (React Query)
3. تحقق من أن الحالة تتغير في Progress Steps

### 3. اختبار Toast Notifications

1. قم بإجراء أي إجراء (إنشاء، تحديث، إلخ)
2. تحقق من ظهور Toast Notification
3. تحقق من أن الرسالة صحيحة

---

## 🐛 اختبارات الأخطاء (Error Testing)

### 1. اختبار Validation Errors

#### محاولة اختيار اقتراح غير موجود:
```http
PUT /api/ProjectProposals/{invalidId}/select
```
**النتيجة المتوقعة:**
- Status: 404 Not Found
- Error message: "Proposal not found"

#### محاولة تقديم اقتراح غير مختار:
```http
POST /api/ProjectProposals/{activeProposalId}/submit
```
**النتيجة المتوقعة:**
- Status: 400 Bad Request
- Error message: "Proposal must be selected first"

### 2. اختبار Authorization Errors

#### محاولة الوصول بدون Token:
```http
POST /api/ProjectProposals/{id}/submit
```
**النتيجة المتوقعة:**
- Status: 401 Unauthorized

### 3. اختبار Business Logic Errors

#### محاولة بدء مشروع غير مقبول:
```http
POST /api/GraduationProjects/{draftProjectId}/start
```
**النتيجة المتوقعة:**
- Status: 400 Bad Request
- Error message: "Project must be approved before starting"

---

## 📊 Checklist الاختبار

### Backend API
- [ ] جميع Endpoints تعمل بشكل صحيح
- [ ] Validation يعمل بشكل صحيح
- [ ] Error Handling يعمل بشكل صحيح
- [ ] Notifications تُرسل بشكل صحيح
- [ ] Status Transitions تعمل بشكل صحيح

### Frontend
- [ ] ProjectLifecyclePage يعرض بشكل صحيح
- [ ] جميع المراحل تظهر بشكل صحيح
- [ ] Modals تعمل بشكل صحيح
- [ ] Toast Notifications تظهر بشكل صحيح
- [ ] التحديثات الفورية تعمل (React Query)
- [ ] Error Handling في Frontend يعمل بشكل صحيح

### Integration
- [ ] Backend و Frontend متصلان بشكل صحيح
- [ ] CORS يعمل بشكل صحيح
- [ ] Authentication يعمل بشكل صحيح
- [ ] البيانات تتدفق بشكل صحيح بين Backend و Frontend

---

## 🔧 أدوات الاختبار

### 1. Swagger UI
- افتح `http://localhost:5165/swagger`
- استخدم Swagger لاختبار جميع Endpoints

### 2. Postman/Thunder Client
- استورد Collection من Swagger
- أنشئ Environment مع Tokens
- قم بإنشاء Tests تلقائية

### 3. Browser DevTools
- افتح Console لرؤية الأخطاء
- افتح Network tab لرؤية الطلبات
- افتح React DevTools لفحص State

---

## 📝 ملاحظات الاختبار

1. **تأكد من تنظيف البيانات**: بعد كل اختبار، قد تحتاج إلى حذف البيانات أو إعادة إنشاءها

2. **استخدم بيانات واقعية**: استخدم بيانات واقعية للاختبار (أسماء، أوصاف، إلخ)

3. **اختبر الحالات الحدية**: اختبر الحالات غير المتوقعة (قيم null، قيم فارغة، إلخ)

4. **اختبر Performance**: تحقق من أن الطلبات لا تستغرق وقتاً طويلاً

5. **اختبر Security**: تحقق من أن المستخدمين لا يمكنهم الوصول إلى بيانات غيرهم

---

## ✅ النتائج المتوقعة

بعد إكمال جميع الاختبارات، يجب أن:

1. ✅ جميع المراحل تعمل بشكل صحيح
2. ✅ جميع الحالات تنتقل بشكل صحيح
3. ✅ جميع الإشعارات تُرسل بشكل صحيح
4. ✅ Frontend يعرض البيانات بشكل صحيح
5. ✅ لا توجد أخطاء في Console
6. ✅ لا توجد أخطاء في Network requests

---

**تاريخ الإنشاء**: 2024-12-18
**آخر تحديث**: 2024-12-18
