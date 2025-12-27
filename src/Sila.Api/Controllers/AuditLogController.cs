using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.AuditLogs.Dtos;
using Sila.Application.Features.Identity.AuditLogs.Queries.GetAuditLogs;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AuditLogController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuditLogController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:AuditLog.Read")]
    public async Task<ActionResult<List<AuditLogDto>>> GetAll(
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] Guid? userId,
        [FromQuery] string? action,
        [FromQuery] int? limit = 100)
    {
        var query = new GetAuditLogsQuery
        {
            FromDate = fromDate,
            ToDate = toDate,
            UserId = userId,
            Action = action,
            Limit = limit
        };

        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }
}

