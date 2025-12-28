using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Deliverables.DomainEvents;

/// <summary>
/// Handles DeliverableEvaluatedEvent to notify team members about evaluation results
/// </summary>
internal sealed class DeliverableEvaluatedEventHandler 
    : INotificationHandler<DeliverableEvaluatedEvent>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<DeliverableEvaluatedEventHandler> _logger;

    public DeliverableEvaluatedEventHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<DeliverableEvaluatedEventHandler> logger)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(DeliverableEvaluatedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling DeliverableEvaluatedEvent for deliverable {DeliverableId} with status {Status}",
            notification.DeliverableId,
            notification.EvaluationStatus);

        try
        {
            // Get project with team
            var project = await _projectRepository.GetByIdWithDetailsAsync(notification.ProjectId, cancellationToken);
            if (project == null)
            {
                _logger.LogWarning("Project {ProjectId} not found for deliverable notification", notification.ProjectId);
                return;
            }

            if (project.TeamId == null)
            {
                _logger.LogWarning("Project {ProjectId} has no team. Notification not sent.", notification.ProjectId);
                return;
            }

            // Get team with members using GetByIdWithDetailsAsync
            var team = await _teamRepository.GetByIdWithDetailsAsync(project.TeamId.Value, cancellationToken);
            if (team == null || team.Members == null || !team.Members.Any())
            {
                _logger.LogWarning("Team {TeamId} not found or has no members", project.TeamId.Value);
                return;
            }

            // Determine notification title and message based on status
            var (title, message) = GetNotificationContent(notification, project.Title.Value);

            // Send notification to all team members
            foreach (var member in team.Members)
            {
                // Get user by student ID
                var studentUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (studentUser == null)
                {
                    _logger.LogWarning("Could not find User for student {StudentId}", member.StudentId);
                    continue;
                }

                // Create notification
                var notificationEntity = Domain.Common.Entities.Notification.Create(
                    studentUser.Id,
                    Domain.Common.ValueObjects.UserType.Student,
                    title,
                    message,
                    Domain.Common.ValueObjects.NotificationType.Evaluation,
                    notification.DeliverableId,
                    "Deliverable"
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
            }

            await _unitOfWork.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Sent notifications for deliverable {DeliverableId} evaluation ({Status}) to {MemberCount} team members",
                notification.DeliverableId,
                notification.EvaluationStatus,
                team.Members.Count);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, 
                "Error handling DeliverableEvaluatedEvent for deliverable {DeliverableId}",
                notification.DeliverableId);
        }
    }

    private static (string title, string message) GetNotificationContent(
        DeliverableEvaluatedEvent notification, 
        string projectTitle)
    {
        return notification.EvaluationStatus switch
        {
            "Approved" => (
                "✅ تم قبول التسليم",
                $"تم قبول وتقييم التسليم '{notification.Title}' في مشروع '{projectTitle}' بدرجة {notification.Score?.ToString("F1") ?? "N/A"}." +
                    (string.IsNullOrEmpty(notification.Comments) ? "" : $" الملاحظات: {notification.Comments}")
            ),
            "Rejected" => (
                "❌ تم رفض التسليم",
                $"تم رفض التسليم '{notification.Title}' في مشروع '{projectTitle}'. السبب: {notification.Comments}"
            ),
            "RevisionRequested" => (
                "🔄 مطلوب تعديل على التسليم",
                $"طلب المشرف تعديلات على التسليم '{notification.Title}' في مشروع '{projectTitle}'. التعديلات المطلوبة: {notification.Comments}"
            ),
            _ => (
                "📋 تحديث على التسليم",
                $"تم تحديث حالة التسليم '{notification.Title}' في مشروع '{projectTitle}'."
            )
        };
    }
}
