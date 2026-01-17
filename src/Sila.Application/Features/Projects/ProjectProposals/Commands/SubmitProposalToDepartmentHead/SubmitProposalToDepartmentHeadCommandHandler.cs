using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SubmitProposalToDepartmentHead;

internal sealed class SubmitProposalToDepartmentHeadCommandHandler : IRequestHandler<SubmitProposalToDepartmentHeadCommand, Result<Unit>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public SubmitProposalToDepartmentHeadCommandHandler(
        IProjectProposalRepository proposalRepository,
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(SubmitProposalToDepartmentHeadCommand request, CancellationToken cancellationToken)
    {
        var proposal = await _proposalRepository.GetByIdAsync(request.ProposalId, cancellationToken);
        if (proposal == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "ProjectProposal.NotFound",
                $"Proposal with ID {request.ProposalId} not found.",
                "The specified project proposal does not exist in the system."
            ));
        }

        // Check if proposal is selected
        if (proposal.Status != Domain.Projects.ValueObjects.ProposalStatus.Selected)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProjectProposal.NotSelected",
                $"Proposal with ID {request.ProposalId} must be selected first.",
                "The proposal must be selected by a team before submitting to department head."
            ));
        }

        if (!proposal.AssignedTeamId.HasValue)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProjectProposal.NoTeam",
                $"Proposal with ID {request.ProposalId} is not assigned to a team.",
                "The proposal must be assigned to a team before submitting."
            ));
        }

        // Get team with details (Members and JoinRequests) to validate team completion
        var team = await _teamRepository.GetByIdWithDetailsAsync(proposal.AssignedTeamId.Value, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {proposal.AssignedTeamId.Value} not found.",
                "The team assigned to this proposal does not exist."
            ));
        }

        // التحقق من اكتمال الفريق
        if (team.Members.Count < team.MaxMembers)
        {
            return Result.Failure<Unit>(Error.Validation(
                "Team.NotComplete",
                "Team is not complete.",
                $"The team must have {team.MaxMembers} members before submitting a proposal. Current members: {team.Members.Count}."
            ));
        }

        // التحقق من عدم وجود طلبات pending
        var hasPendingRequests = team.JoinRequests.Any(r => r.Status == Domain.Projects.ValueObjects.RequestStatus.Pending);
        if (hasPendingRequests)
        {
            return Result.Failure<Unit>(Error.Validation(
                "Team.HasPendingRequests",
                "Team has pending join requests.",
                "All join requests must be approved or rejected before submitting a proposal."
            ));
        }

        // Get team leader's department using LeaderId directly
        if (!team.LeaderId.HasValue)
        {
            return Result.Failure<Unit>(Error.Validation(
                "Team.NoLeader",
                "Team does not have a leader.",
                "The team must have a leader to submit a proposal."
            ));
        }

        var student = await _studentRepository.GetByIdAsync(team.LeaderId.Value, cancellationToken);
        if (student == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Student.NotFound",
                $"Student with ID {team.LeaderId.Value} not found.",
                "The team leader does not exist."
            ));
        }

        var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
        if (department == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Department.NotFound",
                $"Department with ID {student.DepartmentId} not found.",
                "The department does not exist."
            ));
        }

        if (!department.HeadId.HasValue)
        {
            return Result.Failure<Unit>(Error.Validation(
                "Department.NoHead",
                $"Department {department.Name} does not have a head.",
                "The department must have a head to submit proposals."
            ));
        }

        // Submit proposal and set to under review
        proposal.SubmitToDepartmentHead();
        proposal.SetUnderReview();
        _proposalRepository.Update(proposal);

        // Update associated project status to Submitted after submitting proposal to department head
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        var associatedProject = allProjects.FirstOrDefault(p => p.ProjectProposalId == request.ProposalId);
        if (associatedProject != null)
        {
            // Change project status to Submitted after submitting proposal
            // This reflects that the project proposal has been submitted for review
            if (associatedProject.Status.CanTransitionTo(ProjectStatus.Submitted))
            {
                associatedProject.ChangeStatus(ProjectStatus.Submitted);
                _projectRepository.Update(associatedProject);
            }
        }

        // Get department head User.Id from StaffId
        // var departmentHeadUser = await _userRepository.GetByStaffIdAsync(department.HeadId.Value, cancellationToken);
        // if (departmentHeadUser == null)
        // {
        //     return Result.Failure<Unit>(Error.NotFound(
        //         "User.NotFound",
        //         $"User for department head with StaffId {department.HeadId.Value} not found.",
        //         "The department head user account does not exist."
        //     ));
        // }
        //
        // // Create notification for department head
        // var notification = Domain.Common.Entities.Notification.Create(
        //     departmentHeadUser.Id, // Use User.Id, not StaffId
        //     Domain.Common.ValueObjects.UserType.Staff,
        //     "طلب مراجعة فكرة مشروع",
        //     $"تم تقديم فكرة مشروع '{proposal.Title}' من قبل فريق للمراجعة.",
        //     Domain.Common.ValueObjects.NotificationType.ProposalSubmitted,
        //     proposal.Id,
        //     "ProjectProposal"
        // );
        // await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
