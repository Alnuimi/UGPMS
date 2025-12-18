using MediatR;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;

public class VerifyWhatsAppCommand : IRequest<Unit>
{
    public string Code { get; set; } = string.Empty;
    public string UsernameOrEmail { get; set; } = string.Empty;
}

