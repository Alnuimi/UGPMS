using MediatR;

namespace Sila.Application.Features.Identity.Auth.Commands.ResendVerification;

public class ResendVerificationCommand : IRequest<Unit>
{
    public string UsernameOrEmail { get; set; } = string.Empty;
}

