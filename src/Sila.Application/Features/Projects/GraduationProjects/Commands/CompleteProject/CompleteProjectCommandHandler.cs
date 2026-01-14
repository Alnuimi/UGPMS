using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CompleteProject;

internal sealed class CompleteProjectCommandHandler : IRequestHandler<CompleteProjectCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<CompleteProjectCommandHandler> _logger;

    public CompleteProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork,
        ILogger<CompleteProjectCommandHandler> logger)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Unit>> Handle(CompleteProjectCommand request, CancellationToken cancellationToken)
    {
        // Get project
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        // Verify project status is Defended
        if (project.Status != ProjectStatus.Defended)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "GraduationProject.Status.Invalid",
                $"Cannot complete project with status {project.Status.Value}. Project must be in Defended status.",
                "Only projects that have been defended can be completed."
            ));
        }

        // Verify project has a team
        if (!project.TeamId.HasValue)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "GraduationProject.Team.NotFound",
                "Project does not have an associated team.",
                "Only projects with teams can be completed."
            ));
        }

        // Get team and verify student is a member
        var team = await _teamRepository.GetByIdWithDetailsAsync(project.TeamId.Value, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {project.TeamId.Value} not found.",
                "The team associated with this project does not exist in the system."
            ));
        }

        // Verify student is a member of the team
        var isTeamMember = team.Members.Any(m => m.StudentId == request.StudentId);
        if (!isTeamMember)
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "GraduationProject.Complete.AccessDenied",
                "Student is not a member of the project team.",
                "Only team members can complete their project."
            ));
        }

        // Complete the project (which automatically archives it)
        // First transition from Defended to Completed
        project.ChangeStatus(ProjectStatus.Completed);
        
        // Then archive it (Archive() expects Completed status and transitions to Archived)
        // Note: Archive() will check if status is Completed before transitioning to Archived
        project.Archive();
        
        _projectRepository.Update(project);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Project {ProjectId} completed by student {StudentId}", request.ProjectId, request.StudentId);

        return Result.Success(Unit.Value);
    }
}

