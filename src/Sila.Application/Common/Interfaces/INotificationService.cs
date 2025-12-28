using Sila.Application.Features.Notifications.Dtos;

namespace Sila.Application.Common.Interfaces;

/// <summary>
/// Service for sending real-time notifications via SignalR
/// </summary>
public interface INotificationService
{
    /// <summary>
    /// Send a notification to a specific user
    /// </summary>
    Task SendNotificationToUserAsync(Guid userId, NotificationDto notification, CancellationToken cancellationToken = default);

    /// <summary>
    /// Send a notification to multiple users
    /// </summary>
    Task SendNotificationToUsersAsync(IEnumerable<Guid> userIds, NotificationDto notification, CancellationToken cancellationToken = default);

    /// <summary>
    /// Send a notification to a specific group (e.g., team members)
    /// </summary>
    Task SendNotificationToGroupAsync(string groupName, NotificationDto notification, CancellationToken cancellationToken = default);

    /// <summary>
    /// Send a notification to all connected clients
    /// </summary>
    Task SendNotificationToAllAsync(NotificationDto notification, CancellationToken cancellationToken = default);

    /// <summary>
    /// Notify user that their notification count has changed
    /// </summary>
    Task NotifyUnreadCountChangedAsync(Guid userId, int unreadCount, CancellationToken cancellationToken = default);
}

