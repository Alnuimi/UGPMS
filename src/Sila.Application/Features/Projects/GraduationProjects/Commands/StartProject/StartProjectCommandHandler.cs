using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.StartProject;

internal sealed class StartProjectCommandHandler : IRequestHandler<StartProjectCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<StartProjectCommandHandler> _logger;

    public StartProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IUniversityStaffRepository staffRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        ILogger<StartProjectCommandHandler> logger)
    {
        _projectRepository = projectRepository;
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _staffRepository = staffRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Unit>> Handle(StartProjectCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Starting project with ID: {ProjectId}", request.ProjectId);

        // Use GetByIdWithDetailsAsync to ensure Supervisors collection is loaded
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            _logger.LogWarning("Project with ID {ProjectId} not found", request.ProjectId);
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        // Check if team exists (if TeamId is provided)
        if (project.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
            if (team == null)
            {
                _logger.LogWarning("Team with ID {TeamId} not found for project {ProjectId}", project.TeamId.Value, request.ProjectId);
                return Result.Failure<Unit>(Error.NotFound(
                    "Team.NotFound",
                    $"Team with ID {project.TeamId.Value} not found.",
                    "The team associated with this project does not exist in the system."
                ));
            }
        }

        // Check if proposal is approved (by both department head and supervisor)
        if (project.ProjectProposalId.HasValue)
        {
            var proposal = await _proposalRepository.GetByIdAsync(project.ProjectProposalId.Value, cancellationToken);
            if (proposal == null || proposal.Status != Domain.Projects.ValueObjects.ProposalStatus.Approved)
            {
                _logger.LogWarning("Proposal {ProposalId} is not approved for project {ProjectId}", project.ProjectProposalId.Value, request.ProjectId);
                return Result.Failure<Unit>(Error.Validation(
                    "Proposal.NotApproved",
                    "Proposal must be approved by both department head and supervisor before starting the project.",
                    "The proposal must be approved by department head and supervisor first."
                ));
            }
        }

        // Check if project status allows starting
        if (project.Status != Domain.Projects.ValueObjects.ProjectStatus.Approved)
        {
            _logger.LogWarning("Project {ProjectId} status is {Status}, cannot start. Required status: Approved", request.ProjectId, project.Status.Value);
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.NotApproved",
                $"Project with ID {request.ProjectId} must be approved before starting.",
                "The project must be approved by department head and supervisor before starting."
            ));
        }

        // Check if supervisor is approved
        if (!project.Supervisors.Any())
        {
            _logger.LogWarning("Project {ProjectId} has no supervisors", request.ProjectId);
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.NoSupervisor",
                $"Project with ID {request.ProjectId} must have an approved supervisor.",
                "The project must have an approved supervisor before starting."
            ));
        }

        // Start project (this will raise ProjectStartedEvent)
        project.Start();
        _projectRepository.Update(project);

        // Get primary supervisor for notification
        // var primarySupervisor = project.Supervisors.FirstOrDefault();
        // var supervisorStaffId = primarySupervisor?.StaffId;

        // Notify team members
        // if (project.TeamId.HasValue)
        // {
        //     var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
        //     if (team != null)
        //     {
        //         _logger.LogInformation("Sending notifications to {MemberCount} team members for project {ProjectId}", team.Members.Count(), request.ProjectId);
        //         
        //         foreach (var member in team.Members)
        //         {
        //             var notification = Domain.Common.Entities.Notification.Create(
        //                 member.StudentId,
        //                 Domain.Common.ValueObjects.UserType.Student,
        //                 "بدء العمل على المشروع",
        //                 $"تمت الموافقة النهائية على مشروع '{project.Title.Value}' ويمكنكم الآن البدء في العمل.",
        //                 Domain.Common.ValueObjects.NotificationType.ProjectStarted,
        //                 project.Id,
        //                 "GraduationProject"
        //             );
        //             await _notificationRepository.AddAsync(notification, cancellationToken);
        //         }
        //
        //         // Notify team leader if exists
        //         if (team.LeaderId.HasValue)
        //         {
        //             var leaderNotification = Domain.Common.Entities.Notification.Create(
        //                 team.LeaderId.Value,
        //                 Domain.Common.ValueObjects.UserType.Student,
        //                 "بدء العمل على المشروع",
        //                 $"تمت الموافقة النهائية على مشروع '{project.Title.Value}' ويمكنكم الآن البدء في العمل.",
        //                 Domain.Common.ValueObjects.NotificationType.ProjectStarted,
        //                 project.Id,
        //                 "GraduationProject"
        //             );
        //             await _notificationRepository.AddAsync(leaderNotification, cancellationToken);
        //         }
        //     }
        // }

        // Notify supervisor
        // if (supervisorStaffId.HasValue)
        // {
        //     // Get UserId from StaffId (supervisor.Id is UniversityStaff.Id, but notifications need User.Id)
        //     var supervisorUserId = await _userRepository.GetUserIdByStaffIdAsync(supervisorStaffId.Value, cancellationToken);
        //     
        //     if (supervisorUserId.HasValue)
        //     {
        //         _logger.LogInformation("Sending notification to supervisor {SupervisorStaffId} (UserId: {SupervisorUserId}) for project {ProjectId}", 
        //             supervisorStaffId.Value, supervisorUserId.Value, request.ProjectId);
        //         
        //         var supervisorNotification = Domain.Common.Entities.Notification.Create(
        //             supervisorUserId.Value, // Use UserId instead of StaffId
        //             Domain.Common.ValueObjects.UserType.Staff,
        //             "بدء العمل على المشروع",
        //             $"تم بدء العمل على مشروع '{project.Title.Value}' الذي تشرف عليه. يمكنك الآن متابعة تقدم الفريق.",
        //             Domain.Common.ValueObjects.NotificationType.ProjectStarted,
        //             project.Id,
        //             "GraduationProject"
        //         );
        //         await _notificationRepository.AddAsync(supervisorNotification, cancellationToken);
        //     }
        //     else
        //     {
        //         _logger.LogWarning("Could not find UserId for supervisor StaffId {SupervisorStaffId}. Notification not sent.", supervisorStaffId.Value);
        //     }
        // }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Project {ProjectId} started successfully", request.ProjectId);

        return Result.Success(Unit.Value);
    }
}
