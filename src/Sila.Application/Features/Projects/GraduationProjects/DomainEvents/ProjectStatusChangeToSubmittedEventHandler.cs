using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.GraduationProjects.DomainEvents;

internal sealed class ProjectStatusChangeToSubmittedEventHandler
    : INotificationHandler<ProjectStatusChangedEvent>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUserRepository _userRepository;
    
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IUniversityStaffRepository _universityStaffRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly ILogger<ProjectStatusChangeToSubmittedEventHandler> _logger;

    public ProjectStatusChangeToSubmittedEventHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        IUniversityStaffRepository universityStaffRepository,
        IStudentRepository studentRepository,
        ILogger<ProjectStatusChangeToSubmittedEventHandler> logger)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _userRepository = userRepository;
        
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _universityStaffRepository = universityStaffRepository;
        _studentRepository = studentRepository;
        _logger = logger;
    }
    public async Task Handle(ProjectStatusChangedEvent notification, CancellationToken cancellationToken)
    {
        if (notification.NewStatus.ToLowerInvariant() != "submitted")
            return;
        
        _logger.LogInformation(
            "Handling ProjectStatusChangedEvent Status To Submitted for project {ProjectId} from {OldStatus} to {NewStatus}",
            notification.ProjectId,
            notification.OldStatus,
            notification.NewStatus);
        
        // Get project with details
        var project = await _projectRepository.GetByIdWithDetailsAsync(notification.ProjectId, cancellationToken);
        if (project == null)
        {
            _logger.LogWarning("Project {ProjectId} not found. Skipping notification.", notification.ProjectId);
            return;
        }
        
        if (project.TeamId == null)
        {
            _logger.LogWarning("Project {ProjectId} has no team. Skipping notification.", notification.ProjectId);
            return;
        }
        
        // Get team with members
        var team = await _teamRepository.GetByIdWithDetailsAsync(project.TeamId.Value, cancellationToken);
        if (team == null || team.Members == null || !team.Members.Any())
        {
            _logger.LogWarning("Team {TeamId} not found or has no members. Skipping notification.", project.TeamId.Value);
            return;
        }
        var studentId = team.LeaderId ?? team.CreatorId;
        var teamLeader = await _studentRepository.GetByIdAsync(studentId.Value,cancellationToken);
        if (teamLeader == null)
        {
            _logger.LogWarning("Team member {TeamId} not found or has no members. Skipping notification.", project.TeamId.Value);
            return;
        }
        var departmentTeam =
            await _universityStaffRepository.GetByDepartmentIdAsync(teamLeader.DepartmentId, cancellationToken);
        var departmentHead = departmentTeam.Where(d => d.IsHead)
            .Select(d => new { d.Name, d.Id }).FirstOrDefault();
        
        var userHead = await _userRepository.GetByStaffIdAsync(departmentHead.Id, cancellationToken);
        if (userHead is null)
        {
            _logger.LogWarning("Could not find User for DepartmentHead {Id}. Skipping.", departmentHead.Id);
            return;
        }
            
        
        
        var (titleHead, messageHead, notificationTypeHead) = GetNotificationContent( project.Title.Value,
            teamLeader?.Name ?? "غير محدد");
        
        await SendNotification(userHead.Id, titleHead, messageHead,project.Id, notificationTypeHead, cancellationToken);
    }
    
    private static (string title, string message, NotificationType notificationType) GetNotificationContent(
       
        string projectTitle,string teamName, string deptName = "")
    {
        return
        (
            "🚀 طلب مراجعة فكرة مشروع",
            "تم تقديم فكرة مشروع "
            + "( " + projectTitle + " ) "
            + "من قبل الفريق "
            + "( " + teamName + " )"
            +" يرجى مراجعتة"
           
            ,
            NotificationType.ProjectStarted
        );

    }

    private async Task SendNotification(
        Guid userId,
        string title,
        string message,
        Guid projectId,
        NotificationType notificationType, CancellationToken cancellationToken
        )
    {
        // Create notification
        var notificationEntity = Notification.Create(
            userId,
            UserType.Staff,
            title,
            message,
            notificationType,
            projectId,
            "GraduationProject"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        _logger.LogInformation(
            "Created notification {NotificationId} for user head {userId}",
            notificationEntity.Id,
            userId);

        // Send real-time notification
        await _notificationService.SendNotificationToUserAsync(
            userId,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);
            
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}