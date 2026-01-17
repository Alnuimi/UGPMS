using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Projects.GraduationProjects.DomainEvents;

/// <summary>
/// Handles ProjectStatusChangedEvent to notify team members about project status changes
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class ProjectStatusChangedEventHandler 
    : INotificationHandler<ProjectStatusChangedEvent>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUserRepository _userRepository;
    
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ProjectStatusChangedEventHandler> _logger;

    public ProjectStatusChangedEventHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<ProjectStatusChangedEventHandler> logger)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _userRepository = userRepository;
        
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(ProjectStatusChangedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling ProjectStatusChangedEvent for project {ProjectId} from {OldStatus} to {NewStatus}",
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

        // Only send notifications for specific status changes that affect team members
        if (!ShouldNotifyForStatusChange(notification.NewStatus))
        {
            _logger.LogInformation(
                "Status change to {NewStatus} does not require team notification. Skipping.",
                notification.NewStatus);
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

        // Determine notification title and message based on new status
        var (title, message, notificationType) = GetNotificationContent(notification, project.Title.Value);

        var notifiedCount = 0;
        
        

        // Send notification to all team members
        foreach (var member in team.Members)
        {
            // Get user by student ID
            var studentUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
            if (studentUser == null)
            {
                _logger.LogWarning("Could not find User for student {StudentId}. Skipping.", member.StudentId);
                continue;
            }

            // Create notification
            var notificationEntity = Notification.Create(
                
                studentUser.Id,
                UserType.Student,
                title,
                message,
                notificationType,
                notification.ProjectId,
                "GraduationProject"
            );

            await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

            _logger.LogInformation(
                "Created notification {NotificationId} for student {StudentUserId}",
                notificationEntity.Id,
                studentUser.Id);

            // Send real-time notification
            await _notificationService.SendNotificationToUserAsync(
                studentUser.Id,
                NotificationHelper.ToDto(notificationEntity),
                cancellationToken);
            
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            notifiedCount++;
        }

        _logger.LogInformation(
            "Completed handling ProjectStatusChangedEvent. Sent {NotifiedCount} notifications for project {ProjectId} (Status: {NewStatus})",
            notifiedCount,
            notification.ProjectId,
            notification.NewStatus);
    }

    private static bool ShouldNotifyForStatusChange(string newStatus)
    {
        // Only notify for status changes that are relevant to team members
        // Note: ScheduledForDiscussion is handled by DiscussionApprovedEventHandler with more detailed notifications
        return newStatus.ToLowerInvariant() switch
        {
            "underreview" => true,  // Department head approval
            "approved" => true,      // Final approval
            "rejected" => true,      // Rejection
            "inprogress" => true,    // Project started
             "scheduledfordiscussion" => true,  // Handled by DiscussionApprovedEventHandler with detailed info
            "defended" => true,      // Discussion completed
            "completed" => true,     // Project completed
            _ => false
        };
    }

    private static (string title, string message, NotificationType notificationType) GetNotificationContent(
        ProjectStatusChangedEvent notification, 
        string projectTitle)
    {
        return notification.NewStatus.ToLowerInvariant() switch
        {
            "underreview" => (
                "✅ موافقة مبدئية على فكرة المشروع",
                $"تمت الموافقة المبدئية على فكرة مشروع '{projectTitle}' من قبل رئيس القسم. في انتظار موافقة المشرف.",
                NotificationType.ProposalApproved
            ),
            "approved" => (
                "🎉 تمت الموافقة النهائية على المشروع",
                $"تمت الموافقة النهائية على مشروع '{projectTitle}' من قبل المشرف. يمكنك الآن بدء العمل على المشروع.",
                NotificationType.ProposalApproved
            ),
            "rejected" => (
                "❌ تم رفض المشروع",
                $"تم رفض مشروع '{projectTitle}'. يرجى التواصل مع رئيس القسم أو المشرف للمزيد من المعلومات.",
                NotificationType.ProposalRejected
            ),
            "inprogress" => (
                "🚀 بدء المشروع",
                $"تم بدء العمل على مشروع '{projectTitle}'. يمكنك الآن البدء في تقديم التسليمات.",
                NotificationType.ProjectStarted
            ),
            "defended" => (
                "🎓 تمت المناقشة",
                $"تمت مناقشة مشروع '{projectTitle}' بنجاح.",
                NotificationType.StatusChange
            ),
            "completed" => (
                "🏆 تم إكمال المشروع",
                $"تهانينا! تم إكمال مشروع '{projectTitle}' بنجاح.",
                NotificationType.StatusChange
            ),
            _ => (
                "📋 تحديث حالة المشروع",
                $"تم تحديث حالة مشروع '{projectTitle}' إلى '{notification.NewStatus}'.",
                NotificationType.StatusChange
            )
        };
    }
}