using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.Roles.Commands.AssignPermission;
using Sila.Application.Features.Identity.Roles.Commands.CreateRole;
using Sila.Application.Features.Identity.Roles.Commands.RemovePermission;
using Sila.Application.Features.Identity.Roles.Commands.UpdateRole;
using Sila.Application.Features.Identity.Roles.Dtos;
using GetAllRoles = Sila.Application.Features.Identity.Roles.Queries.GetAllRoles;
using GetRoleById = Sila.Application.Features.Identity.Roles.Queries.GetRoleById;
using Microsoft.AspNetCore.Authorization;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RolesController : ControllerBase
{
    private readonly IMediator _mediator;

    public RolesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Roles.Read")]
    public async Task<ActionResult<List<RoleDto>>> GetAll()
    {
        var query = new GetAllRoles.GetAllRolesQuery();
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Roles.Read")]
    public async Task<ActionResult<RoleDetailDto>> GetById(Guid id)
    {
        var query = new GetRoleById.GetRoleByIdQuery { Id = id };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Roles.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateRoleCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]   
    [Authorize(Policy = "Permission:Roles.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateRoleCommand command)
    {
        command.Id = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/permissions")]
    [Authorize(Policy = "Permission:Roles.AssignPermission")]
    public async Task<IActionResult> AssignPermission(Guid id, [FromBody] AssignPermissionCommand command)
    {
        command.RoleId = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}/permissions/{permissionId}")]
    [Authorize(Policy = "Permission:Roles.RemovePermission")]
    public async Task<IActionResult> RemovePermission(Guid id, Guid permissionId)
    {
        var command = new RemovePermissionCommand { RoleId = id, PermissionId = permissionId };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

