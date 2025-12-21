# دليل البدء السريع للاختبار - Quick Start Testing Guide

## 🚀 البدء السريع (3 خطوات)

### 1. تشغيل Backend
```powershell
cd src/Sila.Api
dotnet run
```
✅ يجب أن يظهر: `Now listening on: http://localhost:5165`

### 2. تشغيل Frontend
```powershell
cd frontend
npm run dev
```
✅ يجب أن يظهر: `Local: http://localhost:3000`

### 3. فتح المتصفح
افتح: `http://localhost:3000/project-lifecycle`

---

## ✅ Checklist سريع

### قبل البدء:
- [ ] قاعدة البيانات محدثة (`dotnet ef database update`)
- [ ] Backend يعمل على `http://localhost:5165`
- [ ] Frontend يعمل على `http://localhost:3000`
- [ ] Swagger UI متاح على `http://localhost:5165/swagger`

### اختبار أساسي (5 دقائق):
- [ ] تسجيل الدخول
- [ ] إنشاء اقتراح
- [ ] إنشاء فريق
- [ ] اختيار الاقتراح
- [ ] التحقق من Frontend

---

## 📚 الملفات المرجعية

1. **WORKFLOW_TESTING_GUIDE.md** - دليل اختبار شامل مع جميع السيناريوهات
2. **TEST_SCENARIOS.md** - سيناريوهات اختبار سريعة
3. **test-workflow.ps1** - سكريبت PowerShell للتحقق من النظام

---

## 🔧 تشغيل سكريبت الاختبار

```powershell
.\test-workflow.ps1
```

سيفحص السكريبت:
- ✅ Backend API
- ✅ Swagger UI
- ✅ Frontend

---

## 🎯 نقاط الاختبار الرئيسية

### Backend:
1. جميع Endpoints تعمل
2. Validation يعمل
3. Notifications تُرسل
4. Status Transitions صحيحة

### Frontend:
1. ProjectLifecyclePage يعرض بشكل صحيح
2. جميع المراحل تظهر
3. Modals تعمل
4. Toast Notifications تظهر

---

## 🐛 حل المشاكل الشائعة

### Backend لا يعمل:
```powershell
# تحقق من Port
netstat -ano | findstr :5165

# تحقق من قاعدة البيانات
dotnet ef database update --startup-project ../Sila.Api
```

### Frontend لا يعمل:
```powershell
# إعادة تثبيت Dependencies
cd frontend
rm -rf node_modules
npm install
npm run dev
```

### CORS Errors:
- تأكد من أن Backend CORS Policy يسمح بـ `http://localhost:3000`
- تحقق من `Program.cs` في Backend

---

## 📞 مساعدة

إذا واجهت مشاكل:
1. تحقق من Console Logs (Backend & Frontend)
2. تحقق من Browser DevTools > Network
3. راجع `WORKFLOW_TESTING_GUIDE.md` للتفاصيل

---

**جاهز للاختبار! 🎉**
