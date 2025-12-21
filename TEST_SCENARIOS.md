# سيناريوهات اختبار سريعة - Quick Test Scenarios

## 🚀 اختبار سريع (5 دقائق)

### الخطوات الأساسية:

1. **تسجيل الدخول**
   ```bash
   POST /api/Auth/login
   { "email": "student@test.com", "password": "..." }
   ```

2. **إنشاء اقتراح**
   ```bash
   POST /api/ProjectProposals/general
   { "title": "Test Proposal", "description": "...", "proposedByStaffId": "..." }
   ```

3. **إنشاء فريق**
   ```bash
   POST /api/Teams
   { "name": "Test Team", "leaderId": "...", "maxMembers": 4 }
   ```

4. **اختيار الاقتراح**
   ```bash
   PUT /api/ProjectProposals/{id}/select
   { "proposalId": "...", "teamId": "..." }
   ```

5. **تقديم لرئيس القسم**
   ```bash
   POST /api/ProjectProposals/{id}/submit
   ```

6. **التحقق في Frontend**
   - افتح `/project-lifecycle`
   - تحقق من أن المراحل 1-4 تظهر كـ "completed"

---

## 📋 سيناريو اختبار كامل (30 دقيقة)

### Setup (5 دقائق)
1. تشغيل Backend
2. تشغيل Frontend
3. إنشاء 3 مستخدمين (Student, DepartmentHead, Supervisor)

### Test Execution (20 دقيقة)
1. **المرحلة 1-2**: إنشاء Proposal و Team (2 دقيقة)
2. **المرحلة 3-4**: Select و Submit (2 دقيقة)
3. **المرحلة 5**: Propose Supervisor (2 دقيقة)
4. **المرحلة 6**: Approve Proposal (2 دقيقة)
5. **المرحلة 7**: Approve Supervision (2 دقيقة)
6. **المرحلة 8**: Start Project (2 دقيقة)
7. **المرحلة 9-10**: Submit و Evaluate Deliverable (4 دقيقة)
8. **التحقق النهائي**: Review جميع المراحل (4 دقائق)

### Cleanup (5 دقائق)
- حذف بيانات الاختبار (اختياري)

---

## 🎯 نقاط التحقق السريعة

### ✅ Backend Health Check
```bash
GET /api/Colleges
# يجب أن يعيد 200 OK
```

### ✅ Frontend Health Check
- افتح `http://localhost:3000`
- يجب أن تفتح الصفحة بدون أخطاء

### ✅ Database Connection
- تحقق من أن API يعمل بدون أخطاء Database
- تحقق من Swagger UI

---

## 🔍 Debugging Tips

### إذا فشل الاختبار:

1. **تحقق من Console Logs**
   - Backend: تحقق من Terminal
   - Frontend: تحقق من Browser Console

2. **تحقق من Network Requests**
   - افتح Browser DevTools > Network
   - تحقق من Status Codes
   - تحقق من Response Bodies

3. **تحقق من Database**
   - استخدم SQL Server Management Studio
   - تحقق من البيانات

4. **تحقق من Tokens**
   - تأكد من أن Token صالح
   - تأكد من أن Token يُرسل في Header

---

## 📞 Quick Reference

### Endpoints الرئيسية:
```
POST   /api/Auth/login
POST   /api/ProjectProposals/general
POST   /api/Teams
PUT    /api/ProjectProposals/{id}/select
POST   /api/ProjectProposals/{id}/submit
POST   /api/ProjectProposals/{id}/approve
POST   /api/GraduationProjects
POST   /api/GraduationProjects/{id}/propose-supervisor
POST   /api/GraduationProjects/{id}/approve-supervision
POST   /api/GraduationProjects/{id}/start
```

### Status Values:
```
ProposalStatus: Active, Selected, Submitted, UnderReview, Approved, Rejected
ProjectStatus: Draft, Submitted, UnderReview, Approved, InProgress, Defended, Completed
```
