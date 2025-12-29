using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;

/// <summary>
/// Handles the ApproveJoinRequest command (team leader/creator approves a join request)
/// Note: Notifications are sent via Domain Events (JoinRequestApprovedEventHandler)
/// </summary>
internal sealed class ApproveJoinRequestCommandHandler : IRequestHandler<ApproveJoinRequestCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ApproveJoinRequestCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ApproveJoinRequestCommand request, CancellationToken cancellationToken)
    {
        // Use GetByIdWithDetailsAsync to include Members and JoinRequests
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        var joinRequest = team.JoinRequests.FirstOrDefault(r => r.Id == request.RequestId);
        if (joinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.RequestId} not found.",
                "The specified join request does not exist in the system."
            ));
        }

        // Use Domain Method - this raises TeamJoinRequestApprovedEvent
        team.ApproveJoinRequest(request.RequestId, request.Message);

        // Update Child Entity via Repository
        _teamRepository.UpdateJoinRequest(joinRequest);

        // Get new Member and add it
        var newMember = team.Members.FirstOrDefault(m => m.JoinRequestId == request.RequestId);
        if (newMember != null)
        {
            await _teamRepository.AddMemberAsync(newMember, cancellationToken);
        }

        // Save changes - Domain Events will be processed via Outbox Pattern
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
