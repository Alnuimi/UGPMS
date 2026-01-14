using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.DomainEvents;

/// <summary>
/// Handles TeamIncreaseRequestRejectedEvent to notify requester
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class TeamIncreaseRequestRejectedEventHandler 
    : INotificationHandler<TeamIncreaseRequestRejectedEvent>
{
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<TeamIncreaseRequestRejectedEventHandler> _logger;

    public TeamIncreaseRequestRejectedEventHandler(
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<TeamIncreaseRequestRejectedEventHandler> logger)
    {
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(TeamIncreaseRequestRejectedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamIncreaseRequestRejectedEvent for RequestId: {RequestId}, TeamId: {TeamId}, RequestedBy: {RequestedBy}",
            notification.RequestId,
            notification.TeamId,
            notification.RequestedBy);

        // Get requester user
        var requesterUser = await _userRepository.GetByStudentIdAsync(notification.RequestedBy, cancellationToken);
        if (requesterUser == null)
        {
            _logger.LogWarning("Could not find User for student {StudentId}. Skipping notification.", notification.RequestedBy);
            return;
        }

        // Create notification
        var (title, message) = GetNotificationContent(notification.RejectionReason);
        var notificationEntity = Notification.Create(
            requesterUser.Id,
            UserType.Student,
            title,
            message,
            NotificationType.TeamIncreaseRequestRejected,
            notification.TeamId,
            "Team"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Send real-time notification
        var notificationDto = NotificationHelper.ToDto(notificationEntity);
        await _notificationService.SendNotificationToUserAsync(
            requesterUser.Id,
            notificationDto,
            cancellationToken);

        _logger.LogInformation(
            "Sent rejection notification to requester {StudentId} (UserId: {UserId})",
            notification.RequestedBy,
            requesterUser.Id);
    }

    private static (string title, string message) GetNotificationContent(string? rejectionReason)
    {
        var baseMessage = "تم رفض طلب زيادة سعة الفريق.";
        var message = string.IsNullOrWhiteSpace(rejectionReason)
            ? baseMessage
            : $"{baseMessage} السبب: {rejectionReason}";

        return (
            "تم رفض طلب زيادة سعة الفريق",
            message
        );
    }
}

