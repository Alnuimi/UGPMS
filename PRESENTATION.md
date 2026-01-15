# Sila - نظام إدارة مشاريع التخرج الجامعية
## عرض تقديمي احترافي للمناقشة

---

## 👤 الشخص الأول: Introduction & Problem Domain
**المدة المقترحة: 5-7 دقائق**

---

### Slide 1: عنوان المشروع

# Sila
## نظام إدارة مشاريع التخرج الجامعية

**Graduation Project Management System**

---

**الفريق**: [أسماء الطلاب]  
**التاريخ**: [تاريخ المناقشة]  
**الجامعة**: [اسم الجامعة]

---

### Slide 2: Problem Statement

## المشكلة الحالية

### التحديات في إدارة مشاريع التخرج:

- **إدارة يدوية** لمشاريع التخرج
  - استخدام ملفات Excel و Word
  - تنسيق يدوي للبيانات
  - عدم وجود نظام موحد

- **صعوبة تتبع حالة المشاريع**
  - عدم وضوح المرحلة الحالية
  - صعوبة المتابعة من قبل المشرفين
  - عدم وجود سجل واضح للعمليات

- **عدم وجود نظام موحد للتواصل**
  - اعتماد على البريد الإلكتروني
  - عدم وجود إشعارات منظمة
  - صعوبة التنسيق بين الأطراف

- **صعوبة إدارة الفرق والمواعيد**
  - تنسيق يدوي للفرق
  - صعوبة جدولة المناقشات
  - تعارض في المواعيد

- **عدم وجود أرشفة منظمة**
  - فقدان البيانات التاريخية
  - صعوبة الاسترجاع
  - عدم وجود تقارير شاملة

### الآثار السلبية:
- ⏱️ ضياع الوقت والجهد
- ❌ أخطاء في التنسيق
- 📊 صعوبة المتابعة والإحصائيات

---

### Slide 3: أهداف النظام

## أهداف النظام

### الأهداف الرئيسية:

1. **أتمتة إدارة دورة حياة المشاريع**
   - تتبع تلقائي للمراحل
   - انتقالات منظمة بين الحالات
   - سجل كامل للعمليات

2. **توفير منصة موحدة للتواصل**
   - نظام إشعارات فوري
   - تنسيق مركزي
   - شفافية في العملية

3. **تحسين تتبع التقدم**
   - Dashboard للمشرفين
   - تقارير مفصلة
   - إحصائيات فورية

4. **إدارة فعالة للفرق والصلاحيات**
   - نظام أدوار و permissions مرن
   - إدارة سهلة للفرق
   - تحكم دقيق في الصلاحيات

5. **أرشفة منظمة للمشاريع**
   - حفظ آمن للبيانات
   - إمكانية الاسترجاع
   - تقارير تاريخية

### القيمة المضافة:

✅ **توفير الوقت**: أتمتة العمليات اليدوية  
✅ **تقليل الأخطاء**: قواعد عمل واضحة  
✅ **شفافية**: تتبع كامل للعمليات  
✅ **كفاءة**: تحسين جودة الإدارة

---

### Slide 4: المستخدمون (Actors)

## المستخدمون (Actors)

### 👨‍🎓 الطلاب (Students)

- إنشاء وإدارة الفرق
- تقديم اقتراحات المشاريع
- متابعة حالة المشروع
- تقديم التسليمات (Deliverables)
- المشاركة في المناقشات

### 👨‍🏫 المشرفون (Supervisors)

- الإشراف على المشاريع المكلفين بها
- تقييم التسليمات
- تحديد مواعيد المناقشة
- متابعة تقدم الفرق
- التواصل مع الفرق

### 👨‍💼 رؤساء الأقسام (Department Heads)

- مراجعة واعتماد المشاريع
- إدارة القسم والهيئة التدريسية
- الموافقة على المناقشات
- إدارة إعدادات الفرق
- مراقبة أداء القسم

### 👨‍💻 الإدارة (Admins)

- إدارة النظام الكامل
- إدارة الصلاحيات والأدوار
- التقارير والإحصائيات الشاملة
- إدارة الكليات والأقسام
- مراقبة النظام

---

### Slide 5: نطاق النظام (System Scope)

## نطاق النظام

### ما يشمله النظام:

#### 🔐 إدارة الهوية والمصادقة
- تسجيل الدخول والخروج
- JWT Authentication
- التحقق من البريد الإلكتروني و WhatsApp
- إعادة تعيين كلمة المرور
- إدارة الجلسات

#### 🏛️ إدارة الكليات والأقسام
- إدارة الكليات
- إدارة الأقسام
- إدارة الطلاب
- إدارة الهيئة التدريسية

#### 👥 إدارة الفرق والمشاريع
- إنشاء وإدارة الفرق
- إدارة أعضاء الفريق
- إنشاء وإدارة مشاريع التخرج
- ربط الفرق بالمشاريع

#### 💡 نظام الاقتراحات
- اقتراحات عامة (من الهيئة التدريسية)
- اقتراحات خاصة (من الفرق)
- اختيار الاقتراحات
- مراجعة واعتماد الاقتراحات

#### 📦 نظام التسليمات والتقييم
- تقديم التسليمات (Deliverables)
- تقييم التسليمات
- متابعة التقدم
- سجل التقييمات

#### 🎓 نظام المناقشات
- اقتراح مواعيد المناقشة
- اختيار اللجان
- حجز القاعات
- إدارة المناقشات

#### 🔔 نظام الإشعارات
- إشعارات فورية (Real-time)
- إشعارات حسب الأدوار
- أنواع متعددة من الإشعارات

#### 📊 الأرشفة والتقارير
- أرشفة المشاريع المكتملة
- تقارير شاملة
- Dashboard للإحصائيات

---

## 👤 الشخص الثاني: System Design & Architecture
**المدة المقترحة: 8-10 دقائق**

---

### Slide 6: System Overview

## نظرة عامة على النظام

### التقنيات المستخدمة:

#### Backend
- **.NET 9.0** - Framework حديث وقوي
- **ASP.NET Core Web API** - RESTful API
- **SQL Server** - قاعدة بيانات علائقية
- **Entity Framework Core** - ORM
- **SignalR** - Real-time Communication

#### Frontend
- **React.js 18** - مكتبة UI حديثة
- **TypeScript** - Type Safety
- **Vite** - Build Tool سريع
- **Tailwind CSS** - Styling Framework
- **React Query** - State Management

### المبادئ المعمارية:

🏗️ **Clean Architecture** - فصل الطبقات  
🎯 **Domain-Driven Design (DDD)** - تصميم قائم على النطاق  
📝 **CQRS Pattern** - فصل القراءة عن الكتابة  
🔀 **Separation of Concerns** - فصل الاهتمامات

---

### Slide 7: Clean Architecture - نظرة عامة

## Clean Architecture - نظرة عامة

### الطبقات الأربع:

```mermaid
graph TB
    subgraph "API Layer"
        API[Controllers<br/>Middleware<br/>Authentication]
    end
    
    subgraph "Application Layer"
        APP[Use Cases<br/>Commands/Queries<br/>DTOs<br/>Validation]
    end
    
    subgraph "Domain Layer"
        DOM[Entities<br/>Value Objects<br/>Domain Events<br/>Business Logic]
    end
    
    subgraph "Infrastructure Layer"
        INF[Data Access<br/>External Services<br/>Email, Notifications]
    end
    
    API --> APP
    API --> INF
    APP --> DOM
    INF --> APP
    INF --> DOM
    
    style DOM fill:#ffd700
    style APP fill:#90ee90
    style INF fill:#87ceeb
    style API fill:#ffb6c1
```

### 1. Domain Layer (القلب) 🟡
- Entities (الكيانات)
- Value Objects (كائنات القيمة)
- Domain Events (أحداث النطاق)
- Business Logic (منطق العمل)

### 2. Application Layer (الطبقة التطبيقية) 🟢
- Use Cases (حالات الاستخدام)
- Commands/Queries (الأوامر والاستعلامات)
- DTOs (كائنات نقل البيانات)
- Validation (التحقق)

### 3. Infrastructure Layer (طبقة البنية التحتية) 🔵
- Data Access (الوصول للبيانات - EF Core)
- External Services (الخدمات الخارجية)
- Email, Notifications (البريد والإشعارات)
- File Storage (تخزين الملفات)

### 4. API Layer (طبقة الواجهة) 🔴
- Controllers (المتحكمات)
- Middleware (البرمجيات الوسيطة)
- Authentication (المصادقة)

---

### Slide 8: Clean Architecture Diagram

## Clean Architecture - اتجاه التبعيات

```mermaid
graph LR
    subgraph "Dependency Rule"
        direction TB
        API_Layer[API Layer]
        APP_Layer[Application Layer]
        INF_Layer[Infrastructure Layer]
        DOM_Layer[Domain Layer]
        
        API_Layer --> APP_Layer
        API_Layer --> INF_Layer
        APP_Layer --> DOM_Layer
        INF_Layer --> APP_Layer
        INF_Layer --> DOM_Layer
    end
    
    style DOM_Layer fill:#ffd700,stroke:#333,stroke-width:3px
    style APP_Layer fill:#90ee90,stroke:#333,stroke-width:2px
    style INF_Layer fill:#87ceeb,stroke:#333,stroke-width:2px
    style API_Layer fill:#ffb6c1,stroke:#333,stroke-width:2px
```

### قاعدة التبعيات (Dependency Rule):

- ✅ **Domain في المركز** - لا يعتمد على أي طبقة
- ✅ **Application يعتمد على Domain فقط**
- ✅ **Infrastructure يعتمد على Application و Domain**
- ✅ **API يعتمد على جميع الطبقات**

### الفوائد:

🔧 **استقلالية الطبقات** - كل طبقة مستقلة  
🧪 **سهولة الاختبار** - Domain قابل للاختبار بدون Infrastructure  
🔄 **قابلية الصيانة** - تغيير طبقة لا يؤثر على الأخرى  
📈 **قابلية التوسع** - إضافة Features جديدة بسهولة

---

### Slide 9: Domain-Driven Design (DDD) - المفاهيم الأساسية

## Domain-Driven Design (DDD)

### Bounded Contexts (السياقات المحددة):

```mermaid
graph TB
    subgraph "Identity Context"
        ID[Users<br/>Roles<br/>Permissions<br/>Authentication]
    end
    
    subgraph "Academic Context"
        AC[Colleges<br/>Departments<br/>Students<br/>University Staff]
    end
    
    subgraph "Projects Context"
        PC[Graduation Projects<br/>Teams<br/>Proposals<br/>Deliverables<br/>Discussions]
    end
    
    subgraph "Facilities Context"
        FC[Rooms<br/>Availability<br/>Bookings]
    end
    
    style ID fill:#e1f5ff
    style AC fill:#fff4e1
    style PC fill:#e8f5e9
    style FC fill:#f3e5f5
```

#### 1. Identity Context
- المستخدمون (Users)
- الأدوار (Roles)
- الصلاحيات (Permissions)
- المصادقة (Authentication)

#### 2. Academic Context
- الكليات (Colleges)
- الأقسام (Departments)
- الطلاب (Students)
- الهيئة التدريسية (University Staff)

#### 3. Projects Context
- مشاريع التخرج (Graduation Projects)
- الفرق (Teams)
- الاقتراحات (Proposals)
- التسليمات (Deliverables)
- المناقشات (Discussions)

#### 4. Facilities Context
- القاعات (Rooms)
- التوافر (Availability)
- الحجوزات (Bookings)

### Aggregates (التجميعات):

- **User** (Aggregate Root) - إدارة المستخدمين
- **GraduationProject** (Aggregate Root) - إدارة المشاريع
- **Team** (Aggregate Root) - إدارة الفرق
- **Room** (Aggregate Root) - إدارة القاعات

### Value Objects (كائنات القيمة):

- `ProjectStatus` - حالات المشروع
- `ProposalStatus` - حالات الاقتراح
- `DiscussionStatus` - حالات المناقشة
- `NotificationType` - أنواع الإشعارات

---

### Slide 10: Domain Model - Projects Context

## Domain Model - Projects Context

```mermaid
erDiagram
    GraduationProject ||--o{ Supervisor : "has"
    GraduationProject ||--o| DiscussionCommittee : "has"
    GraduationProject ||--o{ Deliverable : "has"
    GraduationProject }o--o| Team : "assigned_to"
    GraduationProject }o--o| ProjectProposal : "created_from"
    
    Team ||--o{ TeamMember : "has"
    Team ||--o{ TeamJoinRequest : "has"
    
    DiscussionCommittee }o--o| Room : "scheduled_in"
    
    GraduationProject {
        Guid Id
        string Title
        string Description
        ProjectStatus Status
        DateTimeOffset CreatedAt
    }
    
    Team {
        Guid Id
        string JoinLink
        int MaxMembers
        Guid LeaderId
    }
    
    ProjectProposal {
        Guid Id
        string Title
        ProposalStatus Status
        bool IsGeneral
    }
    
    Deliverable {
        Guid Id
        string Name
        string FilePath
        DateTimeOffset SubmittedAt
    }
    
    DiscussionCommittee {
        Guid Id
        DiscussionStatus Status
        DateTime DiscussionDate
        Guid ChairpersonId
    }
```

### الكيانات الرئيسية:

#### `GraduationProject` (Aggregate Root)
- يحتوي على: Supervisors, DiscussionCommittee, Deliverables
- إدارة دورة حياة المشروع
- قواعد العمل (Business Rules)

#### `Team` (Aggregate Root)
- يحتوي على: TeamMembers, TeamJoinRequests
- إدارة الفريق وأعضائه
- رابط انضمام فريد

#### `ProjectProposal` (Entity)
- اقتراحات عامة أو خاصة
- حالات متعددة (Active, Selected, Approved, etc.)

#### `Deliverable` (Entity)
- التسليمات المقدمة
- التقييمات المرتبطة

#### `DiscussionCommittee` (Child Entity)
- جزء من GraduationProject Aggregate
- إدارة المناقشة واللجنة

### العلاقات:

- Project → Team (Many-to-One)
- Project → Proposal (One-to-One)
- Project → Deliverables (One-to-Many)
- Project → DiscussionCommittee (One-to-One)

---

### Slide 11: CQRS Pattern

## CQRS Pattern
### Command Query Responsibility Segregation

```mermaid
graph LR
    subgraph "Write Side"
        C[Commands]
        CH[Command Handlers]
        DOM[Domain]
        DB1[(Database)]
        
        C --> CH
        CH --> DOM
        DOM --> DB1
    end
    
    subgraph "Read Side"
        Q[Queries]
        QH[Query Handlers]
        DTO[DTOs]
        DB2[(Database)]
        
        Q --> QH
        QH --> DTO
        DTO --> DB2
    end
    
    style C fill:#ff6b6b
    style Q fill:#4ecdc4
    style DOM fill:#ffd700
```

### Commands (الأوامر - التعديلات):

- `CreateProject` - إنشاء مشروع جديد
- `ProposeSupervisor` - اقتراح مشرف
- `SubmitDeliverable` - تقديم تسليم
- `ScheduleDiscussion` - جدولة مناقشة
- `ApproveDiscussion` - اعتماد مناقشة

### Queries (الاستعلامات - القراءة):

- `GetProjects` - الحصول على المشاريع
- `GetPendingDiscussions` - المناقشات المعلقة
- `GetAvailableRooms` - القاعات المتاحة
- `GetTeamProjects` - مشاريع الفريق

### الفوائد:

✅ **فصل عمليات القراءة عن الكتابة**  
✅ **تحسين الأداء** - تحسين كل جانب بشكل مستقل  
✅ **سهولة التوسع** - إمكانية استخدام قواعد بيانات مختلفة  
✅ **الوضوح** - كل Handler له مسؤولية واحدة

---

### Slide 12: Application Layer Structure

## Application Layer Structure

### التنظيم (Features-based Organization):

```
Sila.Application/
├── Features/
│   ├── Projects/
│   │   ├── GraduationProjects/
│   │   │   ├── Commands/
│   │   │   │   ├── CreateProject/
│   │   │   │   │   ├── CreateProjectCommand.cs
│   │   │   │   │   ├── CreateProjectCommandHandler.cs
│   │   │   │   │   └── CreateProjectCommandValidator.cs
│   │   │   │   └── ProposeSupervisor/
│   │   │   └── Queries/
│   │   │       ├── GetProjects/
│   │   │       └── GetProjectById/
│   │   └── Teams/
│   ├── Identity/
│   └── Academic/
└── Common/
    ├── DTOs/
    ├── Mappings/
    └── Behaviors/
```

### MediatR (Mediator Pattern):

```mermaid
graph LR
    Controller[Controller] -->|Sends Command| MediatR[MediatR]
    MediatR -->|Routes to| Handler[Command Handler]
    Handler -->|Uses| Repo[Repository]
    Handler -->|Returns| Result[Result]
    Result -->|Back to| Controller
    
    style MediatR fill:#4ecdc4
    style Handler fill:#90ee90
```

- **فصل Controllers عن Business Logic**
- **توجيه تلقائي** للـ Commands/Queries
- **سهولة الاختبار** - Mock MediatR

### AutoMapper:

- **تحويل Entities إلى DTOs**
- **تقليل الكود المتكرر**
- **سهولة الصيانة**

---

### Slide 13: Infrastructure Layer

## Infrastructure Layer

### المكونات الرئيسية:

```mermaid
graph TB
    subgraph "Infrastructure Layer"
        subgraph "Persistence"
            EF[EF Core Configurations]
            REPO[Repository Implementations]
            MIG[Migrations]
        end
        
        subgraph "Services"
            EMAIL[Email Service]
            NOTIF[Notification Service<br/>SignalR]
            FILE[File Storage]
            CACHE[Caching]
        end
        
        subgraph "Background Services"
            REMINDER[Discussion Reminder Service]
        end
    end
    
    style EF fill:#87ceeb
    style REPO fill:#87ceeb
    style MIG fill:#87ceeb
    style EMAIL fill:#90ee90
    style NOTIF fill:#90ee90
    style FILE fill:#90ee90
    style CACHE fill:#90ee90
    style REMINDER fill:#ffd700
```

#### 1. Persistence (الاستمرارية)
- **EF Core Configurations** - تكوين الكيانات
- **Repository Implementations** - تنفيذ واجهات Repository
- **Migrations** - إدارة قاعدة البيانات

#### 2. Services (الخدمات)
- **Email Service** - إرسال البريد الإلكتروني
- **Notification Service (SignalR)** - إشعارات فورية
- **File Storage** - تخزين الملفات
- **Caching** - تحسين الأداء

#### 3. Background Services (الخدمات الخلفية)
- **Discussion Reminder Service** - تذكير بالمناقشات القادمة

---

### Slide 14: لماذا هذا التصميم؟

## لماذا هذا التصميم؟

### المزايا الرئيسية:

#### 1. 🔧 قابلية الصيانة (Maintainability)
- كل طبقة مستقلة
- تغيير طبقة لا يؤثر على الأخرى
- كود منظم وواضح

#### 2. 🧪 قابلية الاختبار (Testability)
- Domain Logic قابل للاختبار بدون Infrastructure
- Mock للـ Dependencies
- Unit Tests و Integration Tests

#### 3. 📈 قابلية التوسع (Scalability)
- سهولة إضافة Features جديدة
- Features-based organization
- فصل واضح للمسؤوليات

#### 4. 🔄 المرونة (Flexibility)
- إمكانية تغيير Infrastructure دون تأثير على Domain
- إمكانية تغيير قاعدة البيانات
- إمكانية إضافة Services جديدة

#### 5. 📖 الوضوح (Clarity)
- كل طبقة لها مسؤولية واضحة
- اتباع Single Responsibility Principle
- كود سهل القراءة والفهم

### الامتثال للمعايير:

✅ **SOLID Principles**  
✅ **Clean Code**  
✅ **Best Practices**  
✅ **Design Patterns**

---

## 👤 الشخص الثالث: Features, Flow & Conclusion
**المدة المقترحة: 7-9 دقائق**

---

### Slide 15: دورة حياة المشروع (Project Lifecycle)

## دورة حياة المشروع

```mermaid
stateDiagram-v2
    [*] --> Draft: إنشاء المشروع
    Draft --> Submitted: تقديم الفكرة
    Submitted --> UnderReview: مراجعة رئيس القسم
    UnderReview --> Approved: موافقة
    UnderReview --> Rejected: رفض
    Approved --> InProgress: بدء المشروع
    InProgress --> ScheduledForDiscussion: جدولة المناقشة
    ScheduledForDiscussion --> Defended: المناقشة
    Defended --> Completed: الإكمال
    Completed --> Archived: الأرشفة
    Rejected --> [*]
    Archived --> [*]
```

### المراحل الـ 12:

1. **الاقتراح** - إنشاء اقتراح مشروع (عام أو خاص)
2. **تشكيل الفريق** - إنشاء فريق أو الانضمام
3. **اختيار المشروع** - اختيار اقتراح من القائمة
4. **تقديم الفكرة** - تقديم لرئيس القسم
5. **اقتراح المشرف** - اقتراح مشرف للفريق
6. **موافقة رئيس القسم** - مراجعة واعتماد
7. **موافقة المشرف** - موافقة على الإشراف
8. **بدء المشروع** - الانتقال إلى InProgress
9. **تقديم التسليمات** - رفع Deliverables
10. **التقييم** - تقييم من قبل المشرف
11. **تحديد موعد المناقشة** - جدولة المناقشة
12. **الإكمال** - إكمال المشروع بعد المناقشة

---

### Slide 16: حالات المشروع (Project Statuses)

## حالات المشروع

### مسار الحالات:

```
Draft → Submitted → UnderReview → Approved/Rejected
                                    ↓
                              InProgress → ScheduledForDiscussion → Defended → Completed → Archived
```

### الحالات:

- **Draft** - مسودة (قبل التقديم)
- **Submitted** - تم التقديم (لرئيس القسم)
- **UnderReview** - قيد المراجعة
- **Approved** - مقبول
- **Rejected** - مرفوض
- **InProgress** - قيد التنفيذ
- **ScheduledForDiscussion** - مجدول للمناقشة
- **Defended** - تمت المناقشة
- **Completed** - مكتمل
- **Archived** - مؤرشف

### الانتقالات:

- ✅ **كل انتقال له قواعد عمل (Business Rules)**
- ✅ **إشعارات تلقائية** عند تغيير الحالة
- ✅ **سجل كامل** للعمليات
- ✅ **التحقق من الصلاحيات** قبل الانتقال

---

### Slide 17: إدارة الفرق (Team Management)

## إدارة الفرق

### الميزات الرئيسية:

#### 1. إنشاء الفريق
- رابط انضمام فريد (`TEAM-ABC123-XYZ789`)
- تحديد القائد
- إعدادات السعة (افتراضي: 4 أعضاء)

#### 2. إدارة الأعضاء
- دعوة أعضاء مباشرة
- طلبات انضمام
- قبول/رفض الطلبات
- إزالة أعضاء

#### 3. إدارة القائد
- تعيين قائد جديد
- إزالة القائد
- نقل القيادة

#### 4. طلب زيادة السعة
- طلب من رئيس القسم
- موافقة/رفض
- تحديث الحد الأقصى

#### 5. ربط الفريق بمشروع
- ربط تلقائي عند اختيار اقتراح
- ربط يدوي من قبل المشرف

### القيود:

- ⚠️ **حد أقصى للأعضاء** (قابل للتعديل من قبل رئيس القسم)
- ⚠️ **يجب إكمال الفريق** قبل المتابعة
- ⚠️ **فريق واحد لكل طالب** في نفس الوقت

---

### Slide 18: نظام المناقشات (Discussion System)

## نظام المناقشات

### الميزات:

#### 1. اقتراح موعد مناقشة
- اختيار التاريخ والوقت
- اختيار رئيس اللجنة
- اختيار الأعضاء (2-5 أعضاء)
- اختيار القاعة (اختياري)

#### 2. التحقق من التوافر
- ✅ توافر القاعة
- ✅ توافر رئيس اللجنة
- ✅ توافر الأعضاء
- ✅ عدم التعارض مع مناقشات أخرى

#### 3. موافقة رئيس القسم
- مراجعة الاقتراح
- الموافقة أو الرفض
- إمكانية التعديل

#### 4. تغيير/إلغاء الموعد
- قواعد زمنية واضحة
- موافقات حسب التوقيت

### القواعد الزمنية:

| المدة قبل المناقشة | التغيير | الإلغاء |
|-------------------|---------|---------|
| **أكثر من 7 أيام** | ✅ بدون موافقة | ✅ بدون موافقة (أكثر من 14 يوم) |
| **3-7 أيام** | ⚠️ يحتاج موافقة | ⚠️ يحتاج موافقة (7-14 يوم) |
| **أقل من 3 أيام** | ❌ غير مسموح (استثنائي) | ❌ غير مسموح (أقل من 7 أيام) |

---

### Slide 19: الصلاحيات والأدوار (Roles & Permissions)

## الصلاحيات والأدوار

### الأدوار الرئيسية:

```mermaid
graph TB
    Admin[Admin<br/>جميع الصلاحيات]
    DeptHead[Department Head<br/>إدارة القسم والمشاريع]
    Supervisor[Supervisor<br/>الإشراف والتقييم]
    Committee[Committee Member<br/>التقييم]
    Student[Student<br/>إدارة المشاريع والفرق]
    
    Admin --> DeptHead
    Admin --> Supervisor
    Admin --> Committee
    Admin --> Student
    
    style Admin fill:#ff6b6b
    style DeptHead fill:#4ecdc4
    style Supervisor fill:#95e1d3
    style Committee fill:#fce38a
    style Student fill:#a8e6cf
```

#### 1. Admin
- جميع الصلاحيات
- إدارة النظام الكامل
- إدارة الأدوار والصلاحيات

#### 2. Department Head
- إدارة القسم والمشاريع
- الموافقة على المشاريع
- إدارة المناقشات
- إدارة الفرق

#### 3. Supervisor
- الإشراف على المشاريع
- تقييم التسليمات
- تحديد مواعيد المناقشة

#### 4. Committee Member
- التقييم في المناقشات
- مراجعة المشاريع

#### 5. Student
- إدارة المشاريع والفرق
- تقديم التسليمات
- متابعة التقدم

### نظام الصلاحيات:

- **RBAC** (Role-Based Access Control)
- **50+ صلاحية** منظمة حسب الفئة
- **صلاحيات على مستوى المستخدم** (اختياري)
- **تحكم دقيق** في الوصول

---

### Slide 20: نظام الإشعارات (Notifications)

## نظام الإشعارات

### الميزات:

#### 1. إشعارات فورية (Real-time)
- استخدام **SignalR**
- تحديث فوري بدون تحديث الصفحة
- إشعارات مرئية في الواجهة

#### 2. أنواع الإشعارات:

```mermaid
graph LR
    N[Notifications] --> SR[Supervision Requests]
    N --> PR[Proposal Related]
    N --> DR[Discussion Related]
    N --> DL[Deliverable Related]
    N --> TM[Team Management]
    
    SR --> SR1[SupervisionRequest]
    SR --> SR2[SupervisionApproved]
    SR --> SR3[SupervisionRejected]
    
    PR --> PR1[ProposalSubmitted]
    PR --> PR2[ProposalApproved]
    PR --> PR3[ProposalRejected]
    
    DR --> DR1[DiscussionScheduled]
    DR --> DR2[DiscussionChanged]
    DR --> DR3[DiscussionCancelled]
    
    DL --> DL1[DeliverableSubmitted]
    DL --> DL2[DeliverableEvaluated]
    
    TM --> TM1[TeamJoinRequest]
    TM --> TM2[TeamMemberAdded]
```

#### 3. التطبيق:
- ✅ إشعارات في الواجهة
- ✅ إشعارات بريد إلكتروني (اختياري)
- ✅ إشعارات حسب الأدوار
- ✅ سجل كامل للإشعارات

---

### Slide 21: الأرشفة والتقارير (Archive & Reports)

## الأرشفة والتقارير

### الأرشفة:

#### 1. أرشفة المشاريع المكتملة
- حفظ آمن للبيانات
- الاحتفاظ بالتاريخ الكامل
- إمكانية الاسترجاع

#### 2. أرشفة على مستوى القسم
- أرشفة جماعية
- تقارير تاريخية
- إحصائيات القسم

#### 3. الاحتفاظ بالبيانات التاريخية
- سجل كامل للعمليات
- Audit Logs
- تتبع التغييرات

### التقارير:

#### 1. إحصائيات المشاريع
- عدد المشاريع حسب الحالة
- معدل الإكمال
- توزيع المشاريع

#### 2. تقارير حسب القسم
- أداء القسم
- إحصائيات المشرفين
- تقارير الطلاب

#### 3. Dashboard للإدارة
- نظرة شاملة على النظام
- إحصائيات فورية
- رسوم بيانية

---

### Slide 22: Technology Stack

## Technology Stack

### Backend:

| التقنية | الاستخدام |
|--------|-----------|
| **.NET 9.0** | Framework حديث |
| **ASP.NET Core Web API** | RESTful API |
| **Entity Framework Core** | ORM |
| **MediatR** | CQRS Pattern |
| **AutoMapper** | Object Mapping |
| **JWT** | Authentication |
| **SignalR** | Real-time Communication |
| **BCrypt.Net** | Password Hashing |

### Frontend:

| التقنية | الاستخدام |
|--------|-----------|
| **React.js 18** | UI Library |
| **TypeScript** | Type Safety |
| **Vite** | Build Tool |
| **Tailwind CSS** | Styling |
| **React Query** | State Management |
| **React Router** | Routing |
| **Axios** | HTTP Client |
| **SignalR Client** | Real-time |

### Database:

- **SQL Server** - قاعدة بيانات علائقية
- **EF Core Migrations** - إدارة قاعدة البيانات
- **Indexes** - تحسين الأداء

---

### Slide 23: الإنجازات والنتائج

## الإنجازات والنتائج

### ما تم إنجازه:

#### 1. نظام متكامل
- ✅ نظام كامل لإدارة مشاريع التخرج
- ✅ جميع الميزات المطلوبة
- ✅ واجهة مستخدم حديثة

#### 2. API Endpoints
- ✅ **70+ API Endpoint**
- ✅ RESTful Design
- ✅ Error Handling شامل

#### 3. واجهة المستخدم
- ✅ React.js + TypeScript
- ✅ تصميم متجاوب (Responsive)
- ✅ تجربة مستخدم ممتازة

#### 4. نظام الإشعارات
- ✅ إشعارات فورية (Real-time)
- ✅ SignalR Integration
- ✅ أنواع متعددة من الإشعارات

#### 5. الأرشفة والتقارير
- ✅ أرشفة المشاريع
- ✅ تقارير شاملة
- ✅ Dashboard للإدارة

### الجودة:

✅ **Clean Architecture** - تصميم معماري قوي  
✅ **DDD Principles** - تصميم قائم على النطاق  
✅ **Code Organization** - تنظيم ممتاز  
✅ **Error Handling** - معالجة شاملة للأخطاء  
✅ **Validation** - تحقق من البيانات

---

### Slide 24: التحديات والحلول

## التحديات والحلول

### التحديات:

#### 1. تعقيد دورة حياة المشروع
- **التحدي**: مراحل متعددة وقواعد معقدة
- **الحل**: استخدام DDD لتنظيم المنطق
- **النتيجة**: كود واضح ومنظم

#### 2. إدارة الصلاحيات المعقدة
- **التحدي**: أدوار متعددة وصلاحيات مختلفة
- **الحل**: RBAC مرن مع 50+ صلاحية
- **النتيجة**: تحكم دقيق في الوصول

#### 3. التزامن (Concurrency)
- **التحدي**: تحديثات متزامنة على نفس البيانات
- **الحل**: Optimistic Concurrency Control
- **النتيجة**: منع تضارب البيانات

#### 4. التحقق من التوافر
- **التحدي**: التحقق من توافر القاعات والأعضاء
- **الحل**: Domain Events و Queries متخصصة
- **النتيجة**: تحقق دقيق من التوافر

#### 5. الإشعارات الفورية
- **التحدي**: إشعارات فورية لجميع المستخدمين
- **الحل**: SignalR Hub مع Groups
- **النتيجة**: إشعارات فورية وموثوقة

---

### Slide 25: Future Work

## Future Work

### التحسينات المقترحة:

#### 1. تطبيق Mobile
- تطبيق Android/iOS
- إشعارات Push
- وصول سهل للمستخدمين

#### 2. تحسينات في الأداء
- Caching متقدم (Redis)
- Query Optimization
- Load Balancing

#### 3. تقارير متقدمة
- Analytics Dashboard
- تقارير تفصيلية
- Data Visualization

#### 4. تكامل مع أنظمة أخرى
- تكامل مع أنظمة الجامعة
- APIs للتكامل
- Export/Import البيانات

#### 5. دعم Multi-tenancy
- دعم عدة جامعات
- عزل البيانات
- إدارة مركزية

### التوسعات:

- 🌐 **دعم لغات إضافية** - i18n كامل
- 🤖 **ميزات AI** - مساعدة في التقييم
- 💬 **نظام محادثات متقدم** - تواصل أفضل
- 📱 **PWA Support** - تطبيق ويب تقدمي

---

### Slide 26: الخاتمة

## الخاتمة

### ملخص:

✅ **نظام متكامل** لإدارة مشاريع التخرج  
✅ **تصميم معماري قوي** وقابل للصيانة  
✅ **ميزات شاملة** تغطي جميع احتياجات العملية  
✅ **تقنيات حديثة** وأفضل الممارسات

### القيمة المضافة:

🚀 **أتمتة العملية** - تقليل العمل اليدوي  
⚡ **تحسين الكفاءة** - توفير الوقت والجهد  
📊 **شفافية في التتبع** - متابعة كاملة  
🎯 **جودة عالية** - تصميم احترافي

### الشكر والتقدير:

شكراً لكم على الاستماع  
**أسئلة؟**

---

## ملاحظات للمقدمين

### 👤 الشخص الأول (5-7 دقائق):
- ركز على المشكلة والحل
- اشرح بوضوح الفائدة من النظام
- استخدم أمثلة واقعية

### 👤 الشخص الثاني (8-10 دقائق):
- اشرح التصميم المعماري بوضوح
- استخدم المخططات التوضيحية
- ركز على الفوائد التقنية

### 👤 الشخص الثالث (7-9 دقائق):
- اشرح الميزات والتدفقات
- ركز على القيمة المضافة
- كن مستعداً للأسئلة التقنية

---

**تم إعداد العرض بواسطة فريق Sila**  
**جميع الحقوق محفوظة © 2025**

