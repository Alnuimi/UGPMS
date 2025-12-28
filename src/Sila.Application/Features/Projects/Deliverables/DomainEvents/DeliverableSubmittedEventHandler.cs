using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using SupervisorRole = Sila.Domain.Projects.Entities.SupervisorRole;

namespace Sila.Application.Features.Projects.Deliverables.DomainEvents;

/// <summary>
/// Handles DeliverableSubmittedEvent to notify supervisors about new deliverable submissions
/// </summary>
internal sealed class DeliverableSubmittedEventHandler 
    : INotificationHandler<DeliverableSubmittedEvent>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<DeliverableSubmittedEventHandler> _logger;

    public DeliverableSubmittedEventHandler(
        IGraduationProjectRepository projectRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<DeliverableSubmittedEventHandler> logger)
    {
        _projectRepository = projectRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(DeliverableSubmittedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling DeliverableSubmittedEvent for deliverable {DeliverableId} in project {ProjectId}",
            notification.DeliverableId,
            notification.ProjectId);

        try
        {
            // Get project with supervisors
            var project = await _projectRepository.GetByIdWithDetailsAsync(notification.ProjectId, cancellationToken);
            if (project == null)
            {
                _logger.LogWarning("Project {ProjectId} not found for deliverable notification", notification.ProjectId);
                return;
            }

            if (project.Supervisors == null || !project.Supervisors.Any())
            {
                _logger.LogWarning("Project {ProjectId} has no supervisors. Notification not sent.", notification.ProjectId);
                return;
            }

            // Get primary supervisor
            var primarySupervisor = project.Supervisors.FirstOrDefault(s => s.Role == SupervisorRole.Primary)
                ?? project.Supervisors.FirstOrDefault();

            if (primarySupervisor == null)
            {
                _logger.LogWarning("No supervisor found in project {ProjectId}", notification.ProjectId);
                return;
            }

            // Get supervisor user ID
            var supervisorUserId = await _userRepository.GetUserIdByStaffIdAsync(primarySupervisor.StaffId, cancellationToken);
            if (!supervisorUserId.HasValue)
            {
                _logger.LogWarning("Could not find UserId for supervisor StaffId {StaffId}", primarySupervisor.StaffId);
                return;
            }

            // Create notification
            var notificationEntity = Domain.Common.Entities.Notification.Create(
                supervisorUserId.Value,
                Domain.Common.ValueObjects.UserType.Staff,
                "📥 تسليم جديد للمراجعة",
                $"تم تقديم تسليم جديد '{notification.Title}' ({notification.DeliverableType}) لمشروع '{project.Title.Value}'. يرجى مراجعته وتقييمه.",
                Domain.Common.ValueObjects.NotificationType.Evaluation,
                notification.DeliverableId,
                "Deliverable"
            );

            await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Created notification {NotificationId} for supervisor {SupervisorUserId}",
                notificationEntity.Id,
                supervisorUserId.Value);

            // Send real-time notification
            await _notificationService.SendNotificationToUserAsync(
                supervisorUserId.Value,
                NotificationHelper.ToDto(notificationEntity),
                cancellationToken);

            _logger.LogInformation(
                "Sent real-time notification for deliverable {DeliverableId} to supervisor {SupervisorUserId}",
                notification.DeliverableId,
                supervisorUserId.Value);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, 
                "Error handling DeliverableSubmittedEvent for deliverable {DeliverableId}",
                notification.DeliverableId);
        }
    }
}
