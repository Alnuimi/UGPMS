using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Notifications.Commands.MarkNotificationAsRead;
using Sila.Application.Features.Notifications.Dtos;
using Sila.Application.Features.Notifications.Queries.GetUserNotifications;
using Sila.Application.Features.Notifications.Commands.SendBatchNotifications;
using Microsoft.AspNetCore.Authorization;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly IMediator _mediator;

    public NotificationsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("user/{userId}")]
    [Authorize(Policy = "Permission:Notifications.Read")]
    public async Task<ActionResult<List<NotificationDto>>> GetUserNotifications(Guid userId)
    {
        var notifications = await _mediator.Send(new GetUserNotificationsQuery { UserId = userId });
        return Ok(notifications);
    }

    [HttpPut("{id}/read")]
    [Authorize(Policy = "Permission:Notifications.Read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        await _mediator.Send(new MarkNotificationAsReadCommand { Id = id });
        return NoContent();
    }
    [HttpPost("send-batch")]
    public async Task<IActionResult> SendBatch([FromBody] SendBatchNotificationsCommand command)
    {
        await _mediator.Send(command);
        return Ok();
    }
}

