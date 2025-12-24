using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveSupervision;

internal sealed class ApproveSupervisionCommandHandler : IRequestHandler<ApproveSupervisionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ApproveSupervisionCommandHandler(
        IGraduationProjectRepository projectRepository,
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ApproveSupervisionCommand request, CancellationToken cancellationToken)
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
                "The supervisor must be proposed first before approval."
            ));
        }

        // Approve supervisor
        project.ApproveSupervisor(request.SupervisorStaffId);
        _projectRepository.Update(project);

        // التحقق من دور Staff و Supervisor وتعيينهما تلقائياً إذا لم يكونا موجودين
        var supervisorUser = await _userRepository.GetByStaffIdAsync(request.SupervisorStaffId, cancellationToken);
        if (supervisorUser != null)
        {
            // التأكد من وجود دور Staff
            var staffRole = await _roleRepository.GetByNameAsync("Staff", cancellationToken);
            if (staffRole != null)
            {
                var hasStaffRole = supervisorUser.UserRoles.Any(ur => ur.RoleId == staffRole.Id);
                if (!hasStaffRole)
                {
                    var staffUserRole = UserRole.Create(supervisorUser.Id, staffRole.Id);
                    supervisorUser.AddRole(staffUserRole);
                }
            }

            // التأكد من وجود دور Supervisor
            var supervisorRole = await _roleRepository.GetByNameAsync("Supervisor", cancellationToken);
            if (supervisorRole != null)
            {
                var hasSupervisorRole = supervisorUser.UserRoles.Any(ur => ur.RoleId == supervisorRole.Id);
                if (!hasSupervisorRole)
                {
                    // تعيين دور Supervisor تلقائياً
                    var supervisorUserRole = UserRole.Create(supervisorUser.Id, supervisorRole.Id);
                    supervisorUser.AddRole(supervisorUserRole);
                }
            }

            _userRepository.Update(supervisorUser);
        }

        // Update Proposal Status to Approved after supervisor approval
        if (project.ProjectProposalId.HasValue)
        {
            var proposal = await _proposalRepository.GetByIdAsync(project.ProjectProposalId.Value, cancellationToken);
            if (proposal != null && proposal.Status == Domain.Projects.ValueObjects.ProposalStatus.DepartmentHeadApproved)
            {
                proposal.FinalApprove();
                _proposalRepository.Update(proposal);

                // Send notification to team members about final approval
                if (proposal.AssignedTeamId.HasValue)
                {
                    var proposalTeam = await _teamRepository.GetByIdAsync(proposal.AssignedTeamId.Value, cancellationToken);
                    if (proposalTeam != null)
                    {
                        foreach (var member in proposalTeam.Members)
                        {
                            var notification = Domain.Common.Entities.Notification.Create(
                                member.StudentId,
                                Domain.Common.ValueObjects.UserType.Student,
                                "الموافقة النهائية على المشروع",
                                $"تمت الموافقة النهائية على مشروع '{proposal.Title}'. يمكنكم الآن البدء في العمل.",
                                Domain.Common.ValueObjects.NotificationType.ProposalApproved,
                                proposal.Id,
                                "ProjectProposal"
                            );
                            await _notificationRepository.AddAsync(notification, cancellationToken);
                        }
                    }
                }
            }
        }

        // Notify department head about supervisor approval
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
                        var notification = Domain.Common.Entities.Notification.Create(
                            department.HeadId.Value,
                            Domain.Common.ValueObjects.UserType.Staff,
                            "موافقة المشرف على الإشراف",
                            $"وافق المشرف على الإشراف على مشروع '{project.Title.Value}'. تمت الموافقة النهائية على المشروع.",
                            Domain.Common.ValueObjects.NotificationType.SupervisionApproved,
                            project.Id,
                            "GraduationProject"
                        );
                        await _notificationRepository.AddAsync(notification, cancellationToken);
                    }
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
