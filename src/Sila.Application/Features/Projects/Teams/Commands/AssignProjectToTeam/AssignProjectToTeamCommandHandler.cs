using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;

internal sealed class AssignProjectToTeamCommandHandler : IRequestHandler<AssignProjectToTeamCommand, Unit>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignProjectToTeamCommandHandler(
        ITeamRepository teamRepository,
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(AssignProjectToTeamCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with ID {request.TeamId} not found.");
        }

        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            throw new KeyNotFoundException($"Project with ID {request.ProjectId} not found.");
        }

        team.AssignProject(request.ProjectId);
        project.AssignTeam(request.TeamId);

        _teamRepository.Update(team);
        _projectRepository.Update(project);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

