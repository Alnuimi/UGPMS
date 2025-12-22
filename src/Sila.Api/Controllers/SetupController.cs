using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.Auth.Commands.Register;
using Sila.Domain.Identity.Repositories;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SetupController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IUserRepository _userRepository;

    public SetupController(IMediator mediator, IUserRepository userRepository)
    {
        _mediator = mediator;
        _userRepository = userRepository;
    }

    [HttpPost("create-admin")]
    public async Task<ActionResult<RegisterResponse>> CreateAdmin([FromBody] RegisterCommand command)
    {
        // Check if any admin exists
        if (await _userRepository.AnyAdminExistsAsync())
        {
            return BadRequest(new { message = "Admin user already exists. Setup can only be run once." });
        }

        // Force user type to Staff and ensure StaffNumber is provided
        command.UserType = "Staff";
        if (string.IsNullOrWhiteSpace(command.StaffNumber))
        {
            return BadRequest(new { message = "Staff number is required for admin user" });
        }

        var result = await _mediator.Send(command);

        if (result.IsFailure)
        {
            return result.ToActionResult();
        }

        // After registration, assign Admin role
        // TODO: This should be done through a command handler or service
        // For now, we'll return the response and let the admin assign roles manually

        return Ok(new
        {
            message = "Admin user created successfully. Please assign Admin role manually.",
            userId = result.Value.UserId
        });
    }
}

