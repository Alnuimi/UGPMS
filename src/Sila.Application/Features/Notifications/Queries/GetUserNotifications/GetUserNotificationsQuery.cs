using MediatR;
using Sila.Application.Features.Notifications.Dtos;

namespace Sila.Application.Features.Notifications.Queries.GetUserNotifications;

public class GetUserNotificationsQuery : IRequest<List<NotificationDto>>
{
    public Guid UserId { get; set; }
}

