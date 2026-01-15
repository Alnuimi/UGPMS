using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.SystemHealth.Dtos;
using Sila.Application.Features.SystemHealth.Querys;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
// [Authorize]
public class SystemController: ControllerBase
{
    private readonly IMediator _mediator;

    public SystemController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("health")]
    public async Task<ActionResult<SystemHealthDto>> GetHealth()
    {
        var result = await _mediator.Send(new GetSystemHealthQuery());
        return result.ToActionResult();
    }

    [HttpGet("users-overview")]
    public async Task<ActionResult<UsersOverviewDto>> GetUsersOverview()
    {
        var result = await _mediator.Send(new GetUsersOverviewQuery());
        return result.ToActionResult();
    }

    [HttpGet("sensitive-activities")]
    public async Task<ActionResult<List<SensitiveActivityDto>>> GetSensitiveActivities()
    {
        var result = await _mediator.Send(new GetSensitiveActivitiesQuery());
        return result.ToActionResult();
    }

    [HttpGet("security-alerts")]
    public async Task<ActionResult<List<SecurityAlertDto>>> GetSecurityAlerts()
    {
        var result = await _mediator.Send(new GetSecurityAlertsQuery());
        return result.ToActionResult();
    }
}