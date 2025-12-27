using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.Permissions.Dtos;
using Sila.Application.Features.Identity.Permissions.Queries.GetAllPermissions;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PermissionsController : ControllerBase
{
    private readonly IMediator _mediator;

    public PermissionsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    /// <summary>
    /// Get all permissions
    /// </summary>
    [HttpGet]
    [Authorize(Policy = "Permission:Roles.Read")]
    public async Task<ActionResult<List<PermissionDto>>> GetAll()
    {
        var result = await _mediator.Send(new GetAllPermissionsQuery());
        return result.ToActionResult();
    }
}

