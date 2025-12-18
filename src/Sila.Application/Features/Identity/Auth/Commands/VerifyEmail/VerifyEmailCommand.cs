using MediatR;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmail;

public class VerifyEmailCommand : IRequest<Unit>
{
    public string Token { get; set; } = string.Empty;
}

