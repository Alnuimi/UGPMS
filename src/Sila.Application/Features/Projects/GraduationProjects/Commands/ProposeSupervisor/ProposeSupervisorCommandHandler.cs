using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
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
    private readonly IUnitOfWork _unitOfWork;

    public ProposeSupervisorCommandHandler(
        IGraduationProjectRepository projectRepository,
        IUniversityStaffRepository staffRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _staffRepository = staffRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ProposeSupervisorCommand request, CancellationToken cancellationToken)
    {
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

        // Propose supervisor
        project.ProposeSupervisor(request.SupervisorStaffId);
        _projectRepository.Update(project);

        // Get team to find department head
        if (project.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
            if (team != null)
            {
                var leader = team.Members.FirstOrDefault(m => m.Role == Domain.Projects.Entities.TeamMemberRole.Leader);
                if (leader != null)
                {
                    var student = await _studentRepository.GetByIdAsync(leader.StudentId, cancellationToken);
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
