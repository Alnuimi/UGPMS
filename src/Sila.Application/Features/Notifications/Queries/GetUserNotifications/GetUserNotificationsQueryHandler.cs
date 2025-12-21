using MediatR;
using Sila.Application.Features.Notifications.Dtos;
using Sila.Domain.Common.Repositories;

namespace Sila.Application.Features.Notifications.Queries.GetUserNotifications;

internal sealed class GetUserNotificationsQueryHandler : IRequestHandler<GetUserNotificationsQuery, List<NotificationDto>>
{
    private readonly INotificationRepository _notificationRepository;

    public GetUserNotificationsQueryHandler(INotificationRepository notificationRepository)
    {
        _notificationRepository = notificationRepository;
    }

    public async Task<List<NotificationDto>> Handle(GetUserNotificationsQuery request, CancellationToken cancellationToken)
    {
        var notifications = await _notificationRepository.GetByUserIdAsync(request.UserId, cancellationToken);

        return notifications.Select(n => new NotificationDto
        {
            Id = n.Id,
            UserId = n.UserId,
            UserType = n.UserType.Value,
            Title = n.Title,
            Message = n.Message,
            Type = n.Type.Value,
            IsRead = n.IsRead,
            RelatedEntityId = n.RelatedEntityId,
            RelatedEntityType = n.RelatedEntityType,
            CreatedDate = n.CreatedAt
        }).OrderByDescending(n => n.CreatedDate).ToList();
    }
}

