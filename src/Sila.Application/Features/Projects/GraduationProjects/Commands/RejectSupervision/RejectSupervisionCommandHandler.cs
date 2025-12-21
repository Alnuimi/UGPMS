using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.RejectSupervision;

internal sealed class RejectSupervisionCommandHandler : IRequestHandler<RejectSupervisionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectSupervisionCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(RejectSupervisionCommand request, CancellationToken cancellationToken)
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

        // Check if supervisor is proposed
        var supervisor = project.Supervisors.FirstOrDefault(s => s.StaffId == request.SupervisorStaffId);
        if (supervisor == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Supervisor.NotProposed",
                $"Supervisor with ID {request.SupervisorStaffId} is not proposed for this project.",
                "The supervisor must be proposed first before rejection."
            ));
        }

        // Reject supervisor
        project.RejectSupervisor(request.SupervisorStaffId);
        _projectRepository.Update(project);

        // Notify department head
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
                            var rejectionMessage = string.IsNullOrWhiteSpace(request.Reason)
                                ? $"رفض المشرف الإشراف على مشروع '{project.Title.Value}'."
                                : $"رفض المشرف الإشراف على مشروع '{project.Title.Value}'. السبب: {request.Reason}";

                            var notification = Domain.Common.Entities.Notification.Create(
                                department.HeadId.Value,
                                Domain.Common.ValueObjects.UserType.Staff,
                                "رفض المشرف للإشراف",
                                rejectionMessage,
                                Domain.Common.ValueObjects.NotificationType.SupervisionRejected,
                                project.Id,
                                "GraduationProject"
                            );
                            await _notificationRepository.AddAsync(notification, cancellationToken);
                        }
                    }
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
