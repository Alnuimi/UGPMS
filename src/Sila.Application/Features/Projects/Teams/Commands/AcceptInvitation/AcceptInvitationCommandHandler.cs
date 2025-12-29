using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AcceptInvitation;

/// <summary>
/// Handles the AcceptInvitation command (student accepts a team invitation)
/// Note: Notifications are sent via Domain Events (JoinRequestApprovedEventHandler)
/// </summary>
internal sealed class AcceptInvitationCommandHandler : IRequestHandler<AcceptInvitationCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AcceptInvitationCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(AcceptInvitationCommand request, CancellationToken cancellationToken)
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
                "You can only accept invitations that were sent to you."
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
        var teamJoinRequest = teamWithDetails.JoinRequests.FirstOrDefault(r => r.Id == request.InvitationId);
        if (teamJoinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.InvitationId} not found in team.",
                "The specified join request does not exist in the team."
            ));
        }

        // Verify invitation is pending
        if (teamJoinRequest.Status.Value != "Pending")
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamInvitation.NotPending",
                $"Cannot accept an invitation that is not pending. Current status: {teamJoinRequest.Status.Value}",
                "Only pending invitations can be accepted."
            ));
        }

        // Use Domain Method - this raises TeamJoinRequestApprovedEvent
        teamWithDetails.ApproveJoinRequest(request.InvitationId, null);

        // Update Child Entity via Repository
        _teamRepository.UpdateJoinRequest(teamJoinRequest);

        // Get new Member and add it
        var newMember = teamWithDetails.Members.FirstOrDefault(m => m.JoinRequestId == request.InvitationId);
        if (newMember != null)
        {
            await _teamRepository.AddMemberAsync(newMember, cancellationToken);
        }

        // Save changes - Domain Events will be processed via Outbox Pattern
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
