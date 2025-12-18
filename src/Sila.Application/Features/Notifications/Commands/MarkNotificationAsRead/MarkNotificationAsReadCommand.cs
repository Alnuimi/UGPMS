using MediatR;

namespace Sila.Application.Features.Notifications.Commands.MarkNotificationAsRead;

public class MarkNotificationAsReadCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}

