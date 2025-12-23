using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeSupervisor;

internal sealed class ProposeSupervisorCommandHandler : IRequestHandler<ProposeSupervisorCommand, Result<Unit>>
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

    public ProposeSupervisorCommandHandler(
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
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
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

        // استخدام Domain Method
        project.ProposeSupervisor(request.SupervisorStaffId);

        // Project متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // جلب Supervisor الجديد وإضافته مباشرة
        var newSupervisor = project.Supervisors.FirstOrDefault(s => s.StaffId == request.SupervisorStaffId);
        if (newSupervisor != null)
        {
            await _projectRepository.AddSupervisorAsync(newSupervisor, cancellationToken);
        }

        // التحقق من دور Supervisor وتعيينه تلقائياً إذا لم يكن موجوداً
        var supervisorUser = await _userRepository.GetByStaffIdAsync(request.SupervisorStaffId, cancellationToken);
        if (supervisorUser != null)
        {
            var supervisorRole = await _roleRepository.GetByNameAsync("Supervisor", cancellationToken);
            if (supervisorRole != null)
            {
                // التحقق إذا كان المستخدم لديه دور Supervisor
                var hasSupervisorRole = supervisorUser.UserRoles.Any(ur => ur.RoleId == supervisorRole.Id);
                if (!hasSupervisorRole)
                {
                    // تعيين دور Supervisor تلقائياً
                    var userRole = UserRole.Create(supervisorUser.Id, supervisorRole.Id);
                    supervisorUser.AddRole(userRole);
                    _userRepository.Update(supervisorUser);
                }
            }
        }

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
                        // Notify department head
                        var notification = Domain.Common.Entities.Notification.Create(
                            department.HeadId.Value,
                            Domain.Common.ValueObjects.UserType.Staff,
                            "اقتراح مشرف جديد",
                            $"تم اقتراح مشرف جديد '{supervisor.Name}' لمشروع '{project.Title.Value}'.", 
                            Domain.Common.ValueObjects.NotificationType.SupervisionRequest,
                            project.Id,
                            "GraduationProject"
                        );
                        await _notificationRepository.AddAsync(notification, cancellationToken);
                    }
                }
            }
        }

        // Notify supervisor
        var supervisorNotification = Domain.Common.Entities.Notification.Create(
            request.SupervisorStaffId,
            Domain.Common.ValueObjects.UserType.Staff,
            "طلب إشراف على مشروع",
            $"تم اقتراحك كمشرف على مشروع '{project.Title.Value}'. يرجى مراجعة التفاصيل والموافقة أو الرفض.",
            Domain.Common.ValueObjects.NotificationType.SupervisionRequest,
            project.Id,
            "GraduationProject"
        );
        await _notificationRepository.AddAsync(supervisorNotification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
