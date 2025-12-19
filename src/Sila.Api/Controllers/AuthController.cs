using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Identity.Auth.Commands.ChangePassword;
using Sila.Application.Features.Identity.Auth.Commands.ForgotPassword;
using Sila.Application.Features.Identity.Auth.Commands.Login;
using Sila.Application.Features.Identity.Auth.Commands.Logout;
using Sila.Application.Features.Identity.Auth.Commands.RefreshToken;
using Sila.Application.Features.Identity.Auth.Commands.Register;
using Sila.Application.Features.Identity.Auth.Commands.ResendVerification;
using Sila.Application.Features.Identity.Auth.Commands.ResetPassword;
using Sila.Application.Features.Identity.Auth.Commands.VerifyEmail;
using Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;
using Sila.Application.Features.Identity.Auth.Dtos;
using Sila.Application.Features.Identity.Auth.Queries.GetCurrentUser;
using System.Security.Claims;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuthController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("register")]
    public async Task<ActionResult<RegisterResponse>> Register([FromBody] RegisterCommand command)
    {
        var response = await _mediator.Send(command);
        return Ok(response);
    }

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginCommand command)
    {
        var response = await _mediator.Send(command);
        return Ok(response);
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<RefreshTokenResponse>> RefreshToken([FromBody] RefreshTokenCommand command)
    {
        var response = await _mediator.Send(command);
        return Ok(response);
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailCommand command)
    {
        await _mediator.Send(command);
        return Ok(new { message = "Email verified successfully" });
    }

    [HttpPost("verify-whatsapp")]
    public async Task<IActionResult> VerifyWhatsApp([FromBody] VerifyWhatsAppCommand command)
    {
        await _mediator.Send(command);
        return Ok(new { message = "WhatsApp verified successfully" });
    }

    [HttpPost("resend-verification")]
    public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationCommand command)
    {
        await _mediator.Send(command);
        return Ok(new { message = "Verification code sent successfully" });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout([FromBody] LogoutCommand command)
    {
        // Get user ID from claims if not provided
        if (command.UserId == Guid.Empty)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(userIdClaim, out var userId))
            {
                command.UserId = userId;
            }
        }

        await _mediator.Send(command);
        return Ok(new { message = "Logged out successfully" });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordCommand command)
    {
        await _mediator.Send(command);
        return Ok(new { message = "If the email exists, a password reset link has been sent" });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordCommand command)
    {
        await _mediator.Send(command);
        return Ok(new { message = "Password reset successfully" });
    }

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordCommand command)
    {
        // Get user ID from claims
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(userIdClaim, out var userId))
        {
            command.UserId = userId;
        }
        else
        {
            return Unauthorized();
        }

        await _mediator.Send(command);
        return Ok(new { message = "Password changed successfully" });
    }

    [HttpGet("me")]
    public async Task<ActionResult<AuthUserDto>> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrWhiteSpace(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var query = new GetCurrentUserQuery { UserId = userId };
        var user = await _mediator.Send(query);
        return Ok(user);
    }
}

