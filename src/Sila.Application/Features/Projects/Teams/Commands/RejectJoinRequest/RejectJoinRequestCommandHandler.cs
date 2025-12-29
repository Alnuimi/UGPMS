using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectJoinRequest;

/// <summary>
/// Handles the RejectJoinRequest command (team leader/creator rejects a join request)
/// Note: Notifications are sent via Domain Events (JoinRequestRejectedEventHandler)
/// </summary>
internal sealed class RejectJoinRequestCommandHandler : IRequestHandler<RejectJoinRequestCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectJoinRequestCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(RejectJoinRequestCommand request, CancellationToken cancellationToken)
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

        // Use Domain Method - this raises TeamJoinRequestRejectedEvent
        team.RejectJoinRequest(request.RequestId, request.Message);

        // Update Child Entity via Repository
        _teamRepository.UpdateJoinRequest(joinRequest);

        // Save changes - Domain Events will be processed via Outbox Pattern
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
