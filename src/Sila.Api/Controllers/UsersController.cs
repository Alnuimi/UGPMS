using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.Users.Commands.AssignRole;
using Sila.Application.Features.Identity.Users.Commands.CreateUser;
using Sila.Application.Features.Identity.Users.Commands.LockUser;
using Sila.Application.Features.Identity.Users.Commands.RemoveRole;
using Sila.Application.Features.Identity.Users.Commands.UnlockUser;
using Sila.Application.Features.Identity.Users.Commands.UpdateUser;
using Sila.Application.Features.Identity.Users.Dtos;
using GetAllUsers = Sila.Application.Features.Identity.Users.Queries.GetAllUsers;
using GetUserById = Sila.Application.Features.Identity.Users.Queries.GetUserById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;

    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<UserDto>>> GetAll()
    {
        var query = new GetAllUsers.GetAllUsersQuery();
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UserDetailDto>> GetById(Guid id)
    {
        var query = new GetUserById.GetUserByIdQuery { Id = id };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateUserCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserCommand command)
    {
        command.Id = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/lock")]
    public async Task<IActionResult> Lock(Guid id)
    {
        var command = new LockUserCommand { UserId = id };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/unlock")]
    public async Task<IActionResult> Unlock(Guid id)
    {
        var command = new UnlockUserCommand { UserId = id };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/roles")]
    public async Task<IActionResult> AssignRole(Guid id, [FromBody] AssignRoleCommand command)
    {
        command.UserId = id;
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}/roles/{roleId}")]
    public async Task<IActionResult> RemoveRole(Guid id, Guid roleId)
    {
        var command = new RemoveRoleCommand { UserId = id, RoleId = roleId };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

