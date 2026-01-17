# دليل تحويل العرض إلى Google Slides
## Sila - نظام إدارة مشاريع التخرج الجامعية

---

## 🚀 الطريقة السريعة (الموصى بها)

### استخدام Marp (الأسهل والأسرع)

#### الخطوة 1: تثبيت Marp
```bash
npm install -g @marp-team/marp-cli
```

#### الخطوة 2: تحويل إلى PDF
```bash
marp PRESENTATION.md --pdf --allow-local-files
```

#### الخطوة 3: استيراد إلى Google Slides
1. ارفع ملف `PRESENTATION.pdf` إلى Google Drive
2. اضغط بزر الماوس الأيمن على الملف
3. اختر **"Open with"** → **"Google Slides"**
4. سيتم تحويله تلقائياً إلى Google Slides!

---

## 📝 الطريقة اليدوية (للتحكم الكامل)

### الخطوة 1: إنشاء عرض جديد
1. افتح https://slides.google.com
2. اضغط **"Blank"** لإنشاء عرض جديد
3. اسم العرض: **"Sila - نظام إدارة مشاريع التخرج الجامعية"**

### الخطوة 2: إعداد القالب
1. اضغط **"Theme"** في شريط الأدوات
2. اختر قالب احترافي (مثل: "Modern" أو "Simple")
3. أو استخدم قالب مخصص

### الخطوة 3: إضافة الشرائح

#### لكل شريحة في PRESENTATION.md:

1. **أنشئ شريحة جديدة**: Insert → New slide
2. **انسخ العنوان**: من `### Slide X: العنوان`
3. **انسخ المحتوى**: من محتوى الشريحة
4. **نسخ التنسيق**:
   - العنوان الرئيسي: Heading 1
   - العناوين الفرعية: Heading 2
   - النقاط: Bullet points

---

## 📊 إضافة المخططات (Mermaid Diagrams)

### للمخططات Mermaid في العرض:

#### الطريقة 1: استخدام mermaid.live
1. افتح https://mermaid.live/
2. انسخ كود Mermaid من PRESENTATION.md
3. الصق الكود في المحرر
4. اضغط **"Actions"** → **"Download PNG"**
5. أضف الصورة إلى الشريحة المناسبة في Google Slides

#### الطريقة 2: استخدام mermaid-cli
```bash
npm install -g @mermaid-js/mermaid-cli
mmdc -i diagram.mmd -o diagram.png
```

### المخططات المطلوبة:

1. **Slide 7**: Clean Architecture Diagram
2. **Slide 8**: Dependency Rule Diagram
3. **Slide 9**: Bounded Contexts Diagram
4. **Slide 10**: Domain Model ERD
5. **Slide 11**: CQRS Pattern Diagram
6. **Slide 12**: MediatR Flow Diagram
7. **Slide 13**: Infrastructure Layer Diagram
8. **Slide 15**: Project Lifecycle State Diagram
9. **Slide 19**: Roles Hierarchy Diagram
10. **Slide 20**: Notifications Types Diagram

---

## 🎨 نصائح التنسيق

### 1. الألوان
- **الأزرق**: #1a73e8 (للعنوان الرئيسي)
- **الأخضر**: #34a853 (للنجاح/الإنجازات)
- **الأحمر**: #ea4335 (للتحذيرات)
- **الرمادي**: #5f6368 (للنصوص الثانوية)

### 2. الخطوط
- **العنوان**: Arial أو Roboto (Bold)
- **النص**: Arial أو Roboto (Regular)
- **الكود**: Courier New أو Consolas

### 3. التخطيط
- استخدم **Title Slide** للشريحة الأولى
- استخدم **Title and Body** للشرائح العادية
- استخدم **Two Content** للمقارنات

### 4. الصور والأيقونات
- استخدم أيقونات من **Google Material Icons**
- أو من **Flaticon** أو **Icons8**

---

## 📋 قائمة الشرائح (26 شريحة)

### 👤 الشخص الأول (5 شرائح):
- ✅ Slide 1: عنوان المشروع
- ✅ Slide 2: Problem Statement
- ✅ Slide 3: أهداف النظام
- ✅ Slide 4: المستخدمون (Actors)
- ✅ Slide 5: نطاق النظام

### 👤 الشخص الثاني (9 شرائح):
- ✅ Slide 6: System Overview
- ✅ Slide 7: Clean Architecture - نظرة عامة
- ✅ Slide 8: Clean Architecture Diagram
- ✅ Slide 9: Domain-Driven Design (DDD)
- ✅ Slide 10: Domain Model - Projects Context
- ✅ Slide 11: CQRS Pattern
- ✅ Slide 12: Application Layer Structure
- ✅ Slide 13: Infrastructure Layer
- ✅ Slide 14: لماذا هذا التصميم؟

### 👤 الشخص الثالث (12 شريحة):
- ✅ Slide 15: دورة حياة المشروع
- ✅ Slide 16: حالات المشروع
- ✅ Slide 17: إدارة الفرق
- ✅ Slide 18: نظام المناقشات
- ✅ Slide 19: الصلاحيات والأدوار
- ✅ Slide 20: نظام الإشعارات
- ✅ Slide 21: الأرشفة والتقارير
- ✅ Slide 22: Technology Stack
- ✅ Slide 23: الإنجازات والنتائج
- ✅ Slide 24: التحديات والحلول
- ✅ Slide 25: Future Work
- ✅ Slide 26: الخاتمة

---

## 🔧 أدوات مساعدة

### 1. Markdown to Slides Converters
- **Marp**: https://marp.app/
- **Slideas**: https://slideas.app/
- **Deckset**: https://www.deckset.com/ (Mac only)

### 2. Mermaid Diagram Tools
- **Mermaid Live Editor**: https://mermaid.live/
- **Mermaid CLI**: `npm install -g @mermaid-js/mermaid-cli`

### 3. Google Slides Add-ons
- **Slides Toolbox**: لإضافة ميزات إضافية
- **Unsplash**: لإضافة صور مجانية

---

## ⚡ طريقة سريعة جداً (5 دقائق)

### استخدام HTML ثم Google Slides:

1. افتح ملف `presentation.html` (سيتم إنشاؤه تلقائياً)
2. اضغط **Ctrl+P** (Print)
3. اختر **"Save as PDF"**
4. ارفع PDF إلى Google Drive
5. افتحه بـ Google Slides

---

## 📱 للعرض على الهاتف

1. افتح Google Slides على الهاتف
2. اضغط **"Present"**
3. استخدم **"Presenter View"** للتحكم
4. أو استخدم **"Remote"** للتحكم من الكمبيوتر

---

## ✅ Checklist قبل العرض

- [ ] جميع الشرائح الـ 26 موجودة
- [ ] المخططات Mermaid تم تحويلها إلى صور
- [ ] التنسيق متناسق
- [ ] الخطوط العربية تعمل بشكل صحيح
- [ ] الألوان متناسقة
- [ ] تم اختبار العرض على شاشة العرض
- [ ] تم حفظ نسخة احتياطية

---

## 🆘 حل المشاكل الشائعة

### المشكلة: المخططات لا تظهر
**الحل**: استخدم mermaid.live لتحويلها إلى PNG

### المشكلة: الخطوط العربية لا تعمل
**الحل**: استخدم خطوط Google Fonts مثل "Cairo" أو "Tajawal"

### المشكلة: التنسيق غير صحيح
**الحل**: استخدم "Format" → "Clear formatting" ثم أعد التنسيق

### المشكلة: الملف كبير جداً
**الحل**: قلل حجم الصور أو استخدم ضغط الصور

---

## 📞 الدعم

إذا واجهت أي مشكلة:
1. راجع ملف `PRESENTATION_NOTES.md` للملاحظات التفصيلية
2. استخدم Google Slides Help: https://support.google.com/slides

---

**تم إعداد هذا الدليل تلقائياً**  
**حظاً موفقاً في العرض! 🚀**



