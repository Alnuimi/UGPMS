using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;

internal sealed class AssignProjectToTeamCommandHandler : IRequestHandler<AssignProjectToTeamCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignProjectToTeamCommandHandler(
        ITeamRepository teamRepository,
        IGraduationProjectRepository projectRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _projectRepository = projectRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(AssignProjectToTeamCommand request, CancellationToken cancellationToken)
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

        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        // Check if team already has a project
        if (team.ProjectId.HasValue)
        {
            return Result.Failure<Unit>(Error.Conflict(
                "Team.AlreadyHasProject",
                $"Team with ID {request.TeamId} already has a project assigned.",
                "The team is already assigned to another graduation project."
            ));
        }

        // Check if project already has a team
        if (project.TeamId.HasValue)
        {
            return Result.Failure<Unit>(Error.Conflict(
                "GraduationProject.AlreadyHasTeam",
                $"Project with ID {request.ProjectId} already has a team assigned.",
                "The project is already assigned to another team."
            ));
        }

        team.AssignProject(request.ProjectId);
        project.AssignTeam(request.TeamId);

        _teamRepository.Update(team);
        _projectRepository.Update(project);

        // Create notifications for all team members
        var teamWithDetails = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (teamWithDetails != null)
        {
            foreach (var member in teamWithDetails.Members)
            {
                var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (memberUser != null)
                {
                    var notification = Notification.Create(
                        memberUser.Id,
                        UserType.Student,
                        "تم ربط مشروع بالفريق",
                        $"تم ربط مشروع '{project.Title}' بفريقك",
                        NotificationType.TeamProjectAssigned,
                        team.Id,
                        "Team"
                    );
                    await _notificationRepository.AddAsync(notification, cancellationToken);
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

