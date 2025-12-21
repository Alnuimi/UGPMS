using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;

internal sealed class LeaveTeamCommandHandler : IRequestHandler<LeaveTeamCommand, Unit>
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

    public async Task<Unit> Handle(LeaveTeamCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with ID {request.TeamId} not found.");
        }

        team.RemoveMember(request.MemberId);

        _teamRepository.Update(team);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

