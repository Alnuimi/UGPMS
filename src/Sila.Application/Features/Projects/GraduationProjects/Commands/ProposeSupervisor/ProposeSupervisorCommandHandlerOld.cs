using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeSupervisor;

internal sealed class ProposeSupervisorCommandHandlerOld : IRequestHandler<ProposeSupervisorCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ProposeSupervisorCommandHandlerOld(
        IGraduationProjectRepository projectRepository,
        IUniversityStaffRepository staffRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _staffRepository = staffRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ProposeSupervisorCommand request, CancellationToken cancellationToken)
    {
        // استخدام GetByIdAsync بدلاً من GetByIdWithDetailsAsync لتجنب tracking project entity
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }
        
        // Check if supervisor exists
        var supervisor = await _staffRepository.GetByIdAsync(request.SupervisorStaffId, cancellationToken);
        if (supervisor == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "UniversityStaff.NotFound",
                $"Staff member with ID {request.SupervisorStaffId} not found.",
                "The specified staff member does not exist in the system."
            ));
        }

        // التحقق من Domain Logic أولاً (بدون إضافة إلى collection)
        if (project.Status != Domain.Projects.ValueObjects.ProjectStatus.Draft && 
            project.Status != Domain.Projects.ValueObjects.ProjectStatus.Submitted
            && (project.Supervisors.Count != 0))
        {
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.InvalidStatus",
                $"Cannot propose supervisor for project with status {project.Supervisors.Count} {project.Status.Value}",
                "Supervisor can only be proposed for projects in Draft or Submitted status."
            ));
        }

        // التحقق من أن Supervisor غير موجود مسبقاً (query مباشر بدون tracking)
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        var projectForCheck = allProjects.FirstOrDefault(p => p.Id == request.ProjectId);
        if (projectForCheck != null)
        {
            // التحقق من أن المشرف غير موجود مسبقاً
            if (projectForCheck.Supervisors.Any(s => s.StaffId == request.SupervisorStaffId))
            {
                return Result.Failure<Unit>(Error.Conflict(
                    "Supervisor.AlreadyExists",
                    "Supervisor already proposed or assigned to this project",
                    "This supervisor has already been proposed or assigned to this project."
                ));
            }

            // التحقق من أن الفريق لا يمكنه اقتراح أكثر من مشرف واحد
            if (projectForCheck.Supervisors.Any())
            {
                return Result.Failure<Unit>(Error.Validation(
                    "Supervisor.OnlyOneAllowed",
                    "Only one supervisor can be proposed per team",
                    "A team can only propose one supervisor. Please remove the existing supervisor before proposing a new one."
                ));
            }
        }

        // إنشاء Supervisor مباشرة وإضافته إلى DbContext
        // هذا يمنع مشاكل concurrency التي تحدث عند إضافة entity إلى collection متتبعة
        var newSupervisor = Domain.Projects.Entities.Supervisor.Create(
            request.SupervisorStaffId,
            project.Id,
            Domain.Projects.Entities.SupervisorRole.Primary
        );
        
        await _projectRepository.AddSupervisorAsync(newSupervisor, cancellationToken);
        
        // إضافة Supervisor إلى collection يدوياً (للحفاظ على consistency)
        // لكن بدون استدعاء MarkAsUpdated() لتجنب تحديث project entity
        // project.Supervisors هو IReadOnlyCollection، لذا لا يمكننا إضافته مباشرة
        // لكن هذا لا يهم لأن EF Core سيكتشف العلاقة من خلال ProjectId في Supervisor

        // ملاحظة: تم إزالة إضافة دور Supervisor تلقائياً لتجنب مشاكل concurrency
        // يمكن إضافة دور Supervisor لاحقاً في عملية منفصلة أو في مكان آخر
        // التحقق من دور Supervisor موجود فقط للحصول على supervisorUser للإشعارات
        var supervisorUser = await _userRepository.GetByStaffIdAsync(request.SupervisorStaffId, cancellationToken);

        // Get team to find department head
        if (project.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
            if (team != null && team.LeaderId.HasValue)
            {
                var student = await _studentRepository.GetByIdAsync(team.LeaderId.Value, cancellationToken);
                if (student != null)
                {
                    var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
                    if (department?.HeadId.HasValue == true)
                    {
                        // Notify department head - يجب استخدام User.Id وليس StaffId
                        var departmentHeadUser = await _userRepository.GetByStaffIdAsync(department.HeadId.Value, cancellationToken);
                        if (departmentHeadUser != null)
                        {
                            var notification = Domain.Common.Entities.Notification.Create(
                                departmentHeadUser.Id,
                                Domain.Common.ValueObjects.UserType.Staff,
                                "اقتراح مشرف جديد",
                                $"تم اقتراح المشرف جديد '{supervisor.Name}' لمشروع '{project.Title.Value}'.", 
                                Domain.Common.ValueObjects.NotificationType.SupervisionRequest,
                                project.Id,
                                "GraduationProject"
                            );
                            await _notificationRepository.AddAsync(notification, cancellationToken);
                        }
                    }
                }
            }
        }

        // Notify supervisor - يجب استخدام User.Id وليس StaffId
        if (supervisorUser != null)
        {
            var supervisorNotification = Domain.Common.Entities.Notification.Create(
                supervisorUser.Id,
                Domain.Common.ValueObjects.UserType.Staff,
                "طلب إشراف على مشروع",
                $"تم اقتراحك كمشرف على مشروع '{project.Title.Value}'. يرجى مراجعة التفاصيل والموافقة أو الرفض.",
                Domain.Common.ValueObjects.NotificationType.SupervisionRequest,
                project.Id,
                "GraduationProject"
            );
            await _notificationRepository.AddAsync(supervisorNotification, cancellationToken);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
