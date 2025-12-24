using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeam;

internal sealed class CreateTeamCommandHandler : IRequestHandler<CreateTeamCommand, Result<Guid>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateTeamCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateTeamCommand request, CancellationToken cancellationToken)
    {
        // التحقق من أن الطالب ليس في فريق آخر
        if (await _teamRepository.StudentHasTeamAsync(request.StudentId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "Team.Student.AlreadyHasTeam",
                $"Student with ID {request.StudentId} already belongs to a team.",
                "Each student can only belong to one team. Leave your current team before creating a new one."
            ));
        }

        // Create empty team (Jira-style) - no leader, no members
        var team = Team.Create();
        var teamMember = TeamMember.Create(team.Id, request.StudentId, TeamMemberRole.Member);
        // AddMember will automatically set CreatorId for the first member
        team.AddMember(teamMember);
        
        await _teamRepository.AddAsync(team, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(team.Id);
    }
}

