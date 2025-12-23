using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;

internal sealed class LeaveTeamCommandHandler : IRequestHandler<LeaveTeamCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public LeaveTeamCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(LeaveTeamCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Check if member exists in team
        if (!team.Members.Any(m => m.StudentId == request.MemberId))
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamMember.NotFound",
                $"Member with ID {request.MemberId} not found in the team.",
                "The specified member is not part of this team."
            ));
        }

        // Check if trying to remove the leader
        if (team.LeaderId.HasValue && team.LeaderId.Value == request.MemberId)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamLeave.LeaderCannotLeave",
                "Team leader cannot leave the team.",
                "The team leader must transfer leadership before leaving the team."
            ));
        }

        team.RemoveMember(request.MemberId);

        _teamRepository.Update(team);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

