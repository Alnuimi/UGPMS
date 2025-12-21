using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.RejectProposal;

internal sealed class RejectProposalCommandHandler : IRequestHandler<RejectProposalCommand, Result<Unit>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(RejectProposalCommand request, CancellationToken cancellationToken)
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
                $"Proposal with ID {request.ProposalId} cannot be rejected in current status.",
                "The proposal must be submitted or under review to be rejected."
            ));
        }

        // Reject proposal
        proposal.Reject();
        _proposalRepository.Update(proposal);

        // Send notification to team members
        if (proposal.AssignedTeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(proposal.AssignedTeamId.Value, cancellationToken);
            if (team != null)
            {
                var rejectionMessage = string.IsNullOrWhiteSpace(request.Reason)
                    ? $"تم رفض فكرة مشروع '{proposal.Title}' من قبل رئيس القسم."
                    : $"تم رفض فكرة مشروع '{proposal.Title}' من قبل رئيس القسم. السبب: {request.Reason}";

                foreach (var member in team.Members)
                {
                    var notification = Domain.Common.Entities.Notification.Create(
                        member.StudentId,
                        Domain.Common.ValueObjects.UserType.Student,
                        "رفض فكرة المشروع",
                        rejectionMessage,
                        Domain.Common.ValueObjects.NotificationType.ProposalRejected,
                        proposal.Id,
                        "ProjectProposal"
                    );
                    await _notificationRepository.AddAsync(notification, cancellationToken);
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
