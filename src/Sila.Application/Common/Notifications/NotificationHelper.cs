using Sila.Application.Features.Notifications.Dtos;
using Sila.Domain.Common.Entities;

namespace Sila.Application.Common.Notifications;

/// <summary>
/// Helper class to convert domain notifications to DTOs
/// </summary>
public static class NotificationHelper
{
    /// <summary>
    /// Converts a domain Notification entity to a NotificationDto
    /// </summary>
    public static NotificationDto ToDto(Notification notification)
    {
        return new NotificationDto
        {
            Id = notification.Id,
            UserId = notification.UserId,
            UserType = notification.UserType.Value,
            Title = notification.Title,
            Message = notification.Message,
            Type = notification.Type.Value,
            IsRead = notification.IsRead,
            RelatedEntityId = notification.RelatedEntityId,
            RelatedEntityType = notification.RelatedEntityType,
            CreatedDate = notification.CreatedAt
        };
    }
}

