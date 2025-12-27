using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.Users.Commands.AssignPermission;
using Sila.Application.Features.Identity.Users.Commands.AssignRole;
using Sila.Application.Features.Identity.Users.Commands.CreateUser;
using Sila.Application.Features.Identity.Users.Commands.LockUser;
using Sila.Application.Features.Identity.Users.Commands.RemovePermission;
using Sila.Application.Features.Identity.Users.Commands.RemoveRole;
using Sila.Application.Features.Identity.Users.Commands.UnlockUser;
using Sila.Application.Features.Identity.Users.Commands.UpdateUser;
using Sila.Application.Features.Identity.Users.Dtos;
using GetAllUsers = Sila.Application.Features.Identity.Users.Queries.GetAllUsers;
using GetUserById = Sila.Application.Features.Identity.Users.Queries.GetUserById;
using Microsoft.AspNetCore.Authorization;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;

    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Users.Read")]
    public async Task<ActionResult<List<UserDto>>> GetAll()
    {
        var query = new GetAllUsers.GetAllUsersQuery();
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Users.Read")]
    public async Task<ActionResult<UserDetailDto>> GetById(Guid id)
    {
        var query = new GetUserById.GetUserByIdQuery { Id = id };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Users.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateUserCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Users.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserCommand command)
    {
        command.Id = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/lock")]
    [Authorize(Policy = "Permission:Users.Lock")]
    public async Task<IActionResult> Lock(Guid id)
    {
        var command = new LockUserCommand { UserId = id };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/unlock")]
    [Authorize(Policy = "Permission:Users.Unlock")]
    public async Task<IActionResult> Unlock(Guid id)
    {
        var command = new UnlockUserCommand { UserId = id };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/roles")]
    [Authorize(Policy = "Permission:Users.AssignRole")]
    public async Task<IActionResult> AssignRole(Guid id, [FromBody] AssignRoleCommand command)
    {
        command.UserId = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}/roles/{roleId}")]
    [Authorize(Policy = "Permission:Users.RemoveRole")]
    public async Task<IActionResult> RemoveRole(Guid id, Guid roleId)
    {
        var command = new RemoveRoleCommand { UserId = id, RoleId = roleId };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/permissions")]
    [Authorize(Policy = "Permission:Users.AssignPermission")]
    public async Task<IActionResult> AssignPermission(Guid id, [FromBody] AssignPermissionCommand command)
    {
        command.UserId = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}/permissions/{permissionId}")]
    [Authorize(Policy = "Permission:Users.RemovePermission")]
    public async Task<IActionResult> RemovePermission(Guid id, Guid permissionId)
    {
        var command = new RemovePermissionCommand { UserId = id, PermissionId = permissionId };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

