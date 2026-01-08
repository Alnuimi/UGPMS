using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Identity.Auth.Commands.ChangePassword;
using Sila.Application.Features.Identity.Auth.Commands.ForgotPassword;
using Sila.Application.Features.Identity.Auth.Commands.Login;
using Sila.Application.Features.Identity.Auth.Commands.Logout;
using Sila.Application.Features.Identity.Auth.Commands.RefreshToken;
using Sila.Application.Features.Identity.Auth.Commands.Register;
using Sila.Application.Features.Identity.Auth.Commands.ResendVerification;
using Sila.Application.Features.Identity.Auth.Commands.ResetPassword;
using Sila.Application.Features.Identity.Auth.Commands.VerifyEmailV2;
using Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;
using Sila.Application.Features.Identity.Auth.Dtos;
using Sila.Application.Features.Identity.Auth.Queries.GetCurrentUser;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Sila.Application.Features.Identity.Auth.Commands.VerificationCode;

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
        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<RefreshTokenResponse>> RefreshToken([FromBody] RefreshTokenCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
    
    
    [HttpPost("resend-code")]
    public async Task<IActionResult> ResendCode([FromBody] VerificationCodeRequestCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("verify-whatsapp")]
    public async Task<IActionResult> VerifyWhatsApp([FromBody] VerifyWhatsAppCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("resend-verification")]
    public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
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

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordCommand command)
    {
        var result = await _mediator.Send(command);
        // Always return success for security (don't reveal if email exists)
        return result.ToNoContentActionResult();
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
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

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<AuthUserDto>> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrWhiteSpace(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var query = new GetCurrentUserQuery { UserId = userId };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }
}

