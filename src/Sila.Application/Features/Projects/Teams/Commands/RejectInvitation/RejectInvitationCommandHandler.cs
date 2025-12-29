using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

/// <summary>
/// Handles the RejectInvitation command (student rejects a team invitation)
/// Note: Notifications are sent via Domain Events (JoinRequestRejectedEventHandler)
/// </summary>
internal sealed class RejectInvitationCommandHandler : IRequestHandler<RejectInvitationCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectInvitationCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(RejectInvitationCommand request, CancellationToken cancellationToken)
    {
        // Find the join request to get TeamId
        var joinRequestForValidation = await _teamRepository.GetJoinRequestByIdAsync(request.InvitationId, cancellationToken);
        if (joinRequestForValidation == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamInvitation.NotFound",
                $"Invitation with ID {request.InvitationId} not found.",
                "The specified invitation does not exist in the system."
            ));
        }

        // Verify the invitation belongs to this student
        if (joinRequestForValidation.StudentId != request.StudentId)
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "TeamInvitation.NotOwned",
                $"Invitation with ID {request.InvitationId} does not belong to this student.",
                "You can only reject invitations that were sent to you."
            ));
        }

        // Get Team with Details - this will have tracked JoinRequests collection
        var teamWithDetails = await _teamRepository.GetByIdWithDetailsAsync(joinRequestForValidation.TeamId, cancellationToken);
        if (teamWithDetails == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Find the tracked invitation in Team
        var joinRequest = teamWithDetails.JoinRequests.FirstOrDefault(r => r.Id == request.InvitationId);
        if (joinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.InvitationId} not found in team.",
                "The specified join request does not exist in the team."
            ));
        }

        if (joinRequest.Status.Value != "Pending")
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamInvitation.NotPending",
                $"Cannot reject an invitation that is not pending. Current status: {joinRequest.Status.Value}",
                "Only pending invitations can be rejected."
            ));
        }

        // Use Domain Method - this raises TeamJoinRequestRejectedEvent
        teamWithDetails.RejectJoinRequest(request.InvitationId, "تم رفض الدعوة من قبل الطالب");

        // Update Child Entity via Repository
        _teamRepository.UpdateJoinRequest(joinRequest);

        // Save changes - Domain Events will be processed via Outbox Pattern
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
