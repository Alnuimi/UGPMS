using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Identity.Roles.Commands.AssignPermission;
using Sila.Application.Features.Identity.Roles.Commands.CreateRole;
using Sila.Application.Features.Identity.Roles.Commands.RemovePermission;
using Sila.Application.Features.Identity.Roles.Commands.UpdateRole;
using Sila.Application.Features.Identity.Roles.Dtos;
using GetAllRoles = Sila.Application.Features.Identity.Roles.Queries.GetAllRoles;
using GetRoleById = Sila.Application.Features.Identity.Roles.Queries.GetRoleById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RolesController : ControllerBase
{
    private readonly IMediator _mediator;

    public RolesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<RoleDto>>> GetAll()
    {
        var query = new GetAllRoles.GetAllRolesQuery();
        var roles = await _mediator.Send(query);
        return Ok(roles);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RoleDetailDto>> GetById(Guid id)
    {
        var query = new GetRoleById.GetRoleByIdQuery { Id = id };
        var role = await _mediator.Send(query);
        if (role == null)
        {
            return NotFound();
        }
        return Ok(role);
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateRoleCommand command)
    {
        var roleId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetById), new { id = roleId }, roleId);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateRoleCommand command)
    {
        command.Id = id;
        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPost("{id}/permissions")]
    public async Task<IActionResult> AssignPermission(Guid id, [FromBody] AssignPermissionCommand command)
    {
        command.RoleId = id;
        await _mediator.Send(command);
        return Ok(new { message = "Permission assigned successfully" });
    }

    [HttpDelete("{id}/permissions/{permissionId}")]
    public async Task<IActionResult> RemovePermission(Guid id, Guid permissionId)
    {
        var command = new RemovePermissionCommand { RoleId = id, PermissionId = permissionId };
        await _mediator.Send(command);
        return Ok(new { message = "Permission removed successfully" });
    }
}

