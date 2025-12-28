using Microsoft.AspNetCore.SignalR;
using Sila.Api.Hubs;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Notifications.Dtos;

namespace Sila.Api.Services;

/// <summary>
/// SignalR-based notification service for real-time notifications
/// </summary>
public class NotificationService : INotificationService
{
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        IHubContext<NotificationHub> hubContext,
        ILogger<NotificationService> logger)
    {
        _hubContext = hubContext;
        _logger = logger;
    }

    public async Task SendNotificationToUserAsync(Guid userId, NotificationDto notification, CancellationToken cancellationToken = default)
    {
        try
        {
            await _hubContext.Clients.Group($"user_{userId}")
                .SendAsync("ReceiveNotification", notification, cancellationToken);
            
            _logger.LogInformation("Sent real-time notification {NotificationId} to user {UserId}", 
                notification.Id, userId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send notification {NotificationId} to user {UserId}", 
                notification.Id, userId);
        }
    }

    public async Task SendNotificationToUsersAsync(IEnumerable<Guid> userIds, NotificationDto notification, CancellationToken cancellationToken = default)
    {
        var tasks = userIds.Select(userId => SendNotificationToUserAsync(userId, notification, cancellationToken));
        await Task.WhenAll(tasks);
    }

    public async Task SendNotificationToGroupAsync(string groupName, NotificationDto notification, CancellationToken cancellationToken = default)
    {
        try
        {
            await _hubContext.Clients.Group(groupName)
                .SendAsync("ReceiveNotification", notification, cancellationToken);
            
            _logger.LogInformation("Sent notification {NotificationId} to group {GroupName}", 
                notification.Id, groupName);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send notification {NotificationId} to group {GroupName}", 
                notification.Id, groupName);
        }
    }

    public async Task SendNotificationToAllAsync(NotificationDto notification, CancellationToken cancellationToken = default)
    {
        try
        {
            await _hubContext.Clients.All
                .SendAsync("ReceiveNotification", notification, cancellationToken);
            
            _logger.LogInformation("Sent notification {NotificationId} to all users", notification.Id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send notification {NotificationId} to all users", notification.Id);
        }
    }

    public async Task NotifyUnreadCountChangedAsync(Guid userId, int unreadCount, CancellationToken cancellationToken = default)
    {
        try
        {
            await _hubContext.Clients.Group($"user_{userId}")
                .SendAsync("UnreadCountChanged", unreadCount, cancellationToken);
            
            _logger.LogDebug("Notified user {UserId} of unread count change: {UnreadCount}", userId, unreadCount);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to notify user {UserId} of unread count change", userId);
        }
    }
}

