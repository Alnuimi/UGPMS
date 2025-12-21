using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;

public class VerifyWhatsAppCommand : IRequest<Result>
{
    public string Code { get; set; } = string.Empty;
    public string UsernameOrEmail { get; set; } = string.Empty;
}

