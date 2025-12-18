using MediatR;
using Microsoft.AspNetCore.Mvc;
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

        // Force user type to Staff and ensure StaffId is provided
        command.UserType = "Staff";
        if (!command.StaffId.HasValue)
        {
            return BadRequest(new { message = "Staff ID is required for admin user" });
        }

        var response = await _mediator.Send(command);

        // After registration, assign Admin role
        // TODO: This should be done through a command handler or service
        // For now, we'll return the response and let the admin assign roles manually

        return Ok(new
        {
            message = "Admin user created successfully. Please assign Admin role manually.",
            userId = response.UserId
        });
    }
}

