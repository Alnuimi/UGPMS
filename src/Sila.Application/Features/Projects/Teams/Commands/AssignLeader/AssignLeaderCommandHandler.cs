using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignLeader;

internal sealed class AssignLeaderCommandHandler : IRequestHandler<AssignLeaderCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignLeaderCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(AssignLeaderCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Check if student is a member of the team
        if (!team.Members.Any(m => m.StudentId == request.StudentId))
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "Team.StudentNotMember",
                "Student is not a member of this team.",
                "The student must be a member of the team before being assigned as leader."
            ));
        }

        // Assign leader
        team.AssignLeader(request.StudentId);

        _teamRepository.Update(team);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

