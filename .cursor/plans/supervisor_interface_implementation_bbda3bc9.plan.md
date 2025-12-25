---
name: Supervisor Interface Implementation
overview: إنشاء واجهة كاملة للمشرف لعرض المشاريع المطلوب الإشراف عليها مع إمكانية مراجعة معلومات الفريق والاقتراح والموافقة/الرفض
todos:
  - id: backend-query
    content: إنشاء GetProjectsPendingSupervisorApprovalQuery و QueryHandler في Backend
    status: completed
  - id: backend-controller
    content: إضافة endpoint في GraduationProjectsController لجلب المشاريع المعلقة
    status: completed
  - id: frontend-service
    content: إضافة getProjectsPendingSupervisorApproval method في graduationProjectsService
    status: completed
  - id: frontend-page
    content: إنشاء SupervisorProjectsPage لعرض قائمة المشاريع المعلقة
    status: completed
  - id: frontend-modal
    content: تحسين SupervisorApprovalModal لعرض معلومات الفريق والاقتراح والمشروع
    status: completed
  - id: frontend-routing
    content: إضافة route في App.tsx للصفحة الجديدة
    status: completed
  - id: frontend-sidebar
    content: إضافة menu item في Sidebar للمشرفين
    status: completed
---

# خطة تنفيذ واجهة المشرف (Supervisor Interface)

## الهدف
إنشاء واجهة كاملة للمشرف لعرض المشاريع المطلوب الإشراف عليها، مع إمكانية مراجعة معلومات الفريق والاقتراح والموافقة/الرفض.

## البنية المعمارية

```mermaid
flowchart TD
    A[Supervisor Login] --> B[SupervisorProjectsPage]
    B --> C[GetProjectsPendingSupervisorApprovalQuery]
    C --> D[GraduationProjectsController]
    D --> E[QueryHandler]
    E --> F[IGraduationProjectRepository]
    E --> G[IProjectProposalRepository]
    E --> H[ITeamRepository]
    B --> I[SupervisorApprovalModal]
    I --> J[ApproveSupervisionCommand]
    I --> K[RejectSupervisionCommand]
    J --> L[Notifications]
    K --> L
```

## المراحل التنفيذية

### المرحلة 1: Backend Query

#### 1.1 إنشاء Query
**الملف**: `src/Sila.Application/Features/Projects/GraduationProjects/Queries/GetProjectsPendingSupervisorApproval/GetProjectsPendingSupervisorApprovalQuery.cs`

```csharp
public class GetProjectsPendingSupervisorApprovalQuery : IRequest<Result<List<GraduationProjectDto>>>
{
    public Guid SupervisorStaffId { get; set; }
}
```

#### 1.2 إنشاء QueryHandler
**الملف**: `src/Sila.Application/Features/Projects/GraduationProjects/Queries/GetProjectsPendingSupervisorApproval/GetProjectsPendingSupervisorApprovalQueryHandler.cs`

**المنطق**:
- جلب جميع المشاريع من `IGraduationProjectRepository.GetAllAsync()`
- فلترة المشاريع التي تحتوي على Supervisor مع `StaffId` = `SupervisorStaffId`
- فلترة المشاريع التي Proposal Status = `DepartmentHeadApproved`
- جلب معلومات الفريق (Team) لكل مشروع من `ITeamRepository`
- جلب معلومات الاقتراح (Proposal) من `IProjectProposalRepository`
- جلب أسماء الطلاب باستخدام `IStudentRepository.GetStudentNamesByIdsAsync()`
- جلب أسماء المشرفين باستخدام `IUniversityStaffRepository.GetStaffNamesByIdsAsync()`
- إنشاء `GraduationProjectDto` مع جميع المعلومات

**الاعتماديات**:
- `IGraduationProjectRepository`
- `IProjectProposalRepository`
- `ITeamRepository`
- `IStudentRepository`
- `IUniversityStaffRepository`

### المرحلة 2: Backend Controller

#### 2.1 إضافة Endpoint
**الملف**: `src/Sila.Api/Controllers/GraduationProjectsController.cs`

إضافة method جديد بعد `GetAll()`:

```csharp
[HttpGet("pending-supervisor-approval/{supervisorStaffId}")]
public async Task<ActionResult<List<GraduationProjectDto>>> GetProjectsPendingSupervisorApproval(Guid supervisorStaffId)
{
    var result = await _mediator.Send(new GetProjectsPendingSupervisorApprovalQuery 
    { 
        SupervisorStaffId = supervisorStaffId 
    });
    return result.ToActionResult();
}
```

### المرحلة 3: Frontend Service

#### 3.1 إضافة Service Method
**الملف**: `frontend/src/services/graduationProjectsService.ts`

إضافة method جديد بعد `getById()`:

```typescript
getProjectsPendingSupervisorApproval: async (supervisorStaffId: string): Promise<GraduationProjectDto[]> => {
  const response = await api.get<GraduationProjectDto[]>(
    `/GraduationProjects/pending-supervisor-approval/${supervisorStaffId}`
  )
  return response.data
}
```

### المرحلة 4: Frontend Page

#### 4.1 إنشاء SupervisorProjectsPage
**الملف**: `frontend/src/pages/Supervisor/SupervisorProjectsPage.tsx`

**المكونات**:
- استخدام `getStaffIdFromToken()` من `utils/jwtUtils.ts` للحصول على StaffId
- استخدام `useQuery` مع key `['projectsPendingSupervisorApproval', supervisorStaffId]`
- عرض قائمة المشاريع في Grid (3 أعمدة Desktop, 2 Tablet, 1 Mobile)
- لكل Project Card:
  - العنوان والوصف المختصر
  - Status Badge
  - معلومات الفريق (عدد الأعضاء)
  - تاريخ الإنشاء
  - زر "مراجعة" يفتح `SupervisorApprovalModal`
- Loading State مع Spinner
- Empty State عند عدم وجود مشاريع

**التصميم**: مشابه لـ `SubmittedProposalsPage` في `frontend/src/pages/DepartmentHead/SubmittedProposalsPage.tsx`

### المرحلة 5: تحسين SupervisorApprovalModal

#### 5.1 تحديث Modal
**الملف**: `frontend/src/pages/ProjectLifecycle/SupervisorApprovalModal.tsx`

**التحسينات**:

1. **إضافة Data Fetching**:
   - استخدام `useQuery` لجلب Team: `teamsService.getById(project.teamId)`
   - استخدام `useQuery` لجلب Proposal: `projectProposalsService.getById(project.projectProposalId)`

2. **إضافة UI Sections**:
   
   **قسم معلومات الفريق**:
   - عنوان: "معلومات الفريق"
   - عرض القائد (Leader) مع الاسم
   - قائمة الأعضاء (Members) مع الاسم ورقم الطالب والدور
   - عدد الأعضاء / الحد الأقصى
   
   **قسم معلومات الاقتراح**:
   - عنوان: "معلومات الاقتراح"
   - عنوان ووصف الاقتراح
   - نوع الاقتراح (عام/خاص)
   - حالة الاقتراح
   
   **قسم معلومات المشروع**:
   - عنوان: "معلومات المشروع"
   - عنوان ووصف المشروع
   - حالة المشروع

3. **تحسين التخطيط**:
   - استخدام Grid/Flexbox لترتيب الأقسام
   - إضافة Icons من `lucide-react`
   - Loading states لكل query

### المرحلة 6: Routing

#### 6.1 إضافة Route
**الملف**: `frontend/src/App.tsx`

إضافة import:
```typescript
import SupervisorProjectsPage from './pages/Supervisor/SupervisorProjectsPage'
```

إضافة Route بعد `/department-head/proposals`:
```typescript
<Route
  path="/supervisor/projects"
  element={
    <ProtectedRoute requiredRole="Supervisor">
      <Layout>
        <SupervisorProjectsPage />
      </Layout>
    </ProtectedRoute>
  }
/>
```

### المرحلة 7: Navigation

#### 7.1 إضافة Sidebar Link
**الملف**: `frontend/src/components/Layout/Sidebar.tsx`

إضافة menu item في `menuItems` array بعد `'/department-head/proposals'`:
```typescript
{ 
  path: '/supervisor/projects', 
  labelKey: 'sidebar.supervisorProjects', 
  icon: UserCheck, 
  role: 'Supervisor' 
}
```

## الملفات المطلوبة

### Backend (3 ملفات)
1. `src/Sila.Application/Features/Projects/GraduationProjects/Queries/GetProjectsPendingSupervisorApproval/GetProjectsPendingSupervisorApprovalQuery.cs` (جديد)
2. `src/Sila.Application/Features/Projects/GraduationProjects/Queries/GetProjectsPendingSupervisorApproval/GetProjectsPendingSupervisorApprovalQueryHandler.cs` (جديد)
3. `src/Sila.Api/Controllers/GraduationProjectsController.cs` (تعديل - إضافة endpoint)

### Frontend (5 ملفات)
4. `frontend/src/pages/Supervisor/SupervisorProjectsPage.tsx` (جديد)
5. `frontend/src/pages/ProjectLifecycle/SupervisorApprovalModal.tsx` (تعديل - تحسين)
6. `frontend/src/services/graduationProjectsService.ts` (تعديل - إضافة method)
7. `frontend/src/App.tsx` (تعديل - إضافة route)
8. `frontend/src/components/Layout/Sidebar.tsx` (تعديل - إضافة menu item)

## ملاحظات مهمة

### الأمان
- التحقق من أن المشرف يرى فقط المشاريع التي تم اقتراحه كمشرف عليها
- استخدام `requiredRole="Supervisor"` في ProtectedRoute

### الأداء
- استخدام Batch Queries لجلب الأسماء (Students, Staff) لتجنب N+1 Problem
- استخدام Include في EF Core لجلب البيانات المرتبطة

### UX
- إضافة Loading states في جميع المكونات
- إضافة Empty states عند عدم وجود بيانات
- إضافة Error handling مع رسائل واضحة
- Toast notifications للعمليات

### التوافق
- التأكد من أن SupervisorApprovalModal يعمل من SupervisorProjectsPage و ProjectLifecyclePage
- تحديث البيانات بعد الموافقة/الرفض باستخدام `queryClient.invalidateQueries()`

## التسلسل الزمني

1. Backend Query و Handler
2. Backend Controller Endpoint
3. Frontend Service Method
4. Frontend SupervisorProjectsPage
5. تحسين SupervisorApprovalModal
6. Frontend Routing
7. Frontend Sidebar Navigation
8. Testing و Validation