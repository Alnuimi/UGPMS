using MediatR;

namespace Sila.Application.Features.Notifications.Commands.SendBatchNotifications;

public class SendBatchNotificationsCommand : IRequest
{
    public List<Guid> UserIds { get; set; } = new();
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "General";
}
