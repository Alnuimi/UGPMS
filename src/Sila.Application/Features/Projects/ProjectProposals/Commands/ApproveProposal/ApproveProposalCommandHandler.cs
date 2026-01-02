using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.ApproveProposal;

internal sealed class ApproveProposalCommandHandler : IRequestHandler<ApproveProposalCommand, Result<Unit>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ApproveProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ApproveProposalCommand request, CancellationToken cancellationToken)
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

        // Check if proposal is in correct status
        if (proposal.Status != Domain.Projects.ValueObjects.ProposalStatus.Submitted && 
            proposal.Status != Domain.Projects.ValueObjects.ProposalStatus.UnderReview)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProjectProposal.InvalidStatus",
                $"Proposal with ID {request.ProposalId} cannot be approved in current status.",
                "The proposal must be submitted or under review to be approved."
            ));
        }

        // Approve proposal by department head (intermediate approval - pending supervisor)
        proposal.ApproveByDepartmentHead();
        _proposalRepository.Update(proposal);

        // Update associated project status to UnderReview after department head approval
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        var associatedProject = allProjects.FirstOrDefault(p => p.ProjectProposalId == request.ProposalId);
        if (associatedProject != null)
        {
            // Change project status to UnderReview after department head approval
            // This allows transition to Approved later when supervisor approves
            if (associatedProject.Status.CanTransitionTo(ProjectStatus.UnderReview))
            {
                associatedProject.ChangeStatus(ProjectStatus.UnderReview);
                _projectRepository.Update(associatedProject);
            }
        }

        // Send notification to team members about department head approval (pending supervisor)
        // if (proposal.AssignedTeamId.HasValue)
        // {
        //     var team = await _teamRepository.GetByIdAsync(proposal.AssignedTeamId.Value, cancellationToken);
        //     if (team != null)
        //     {
        //         foreach (var member in team.Members)
        //         {
        //             var notification = Domain.Common.Entities.Notification.Create(
        //                 member.StudentId,
        //                 Domain.Common.ValueObjects.UserType.Student,
        //                 "موافقة مبدئية على فكرة المشروع",
        //                 $"تمت الموافقة المبدئية على فكرة مشروع '{proposal.Title}' من قبل رئيس القسم. في انتظار موافقة المشرف.",
        //                 Domain.Common.ValueObjects.NotificationType.ProposalSubmitted, // يمكن إضافة نوع جديد لاحقاً
        //                 proposal.Id,
        //                 "ProjectProposal"
        //             );
        //             await _notificationRepository.AddAsync(notification, cancellationToken);
        //         }
        //     }
        // }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
