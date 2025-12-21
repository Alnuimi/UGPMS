using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.ResendVerification;

public class ResendVerificationCommand : IRequest<Result>
{
    public string UsernameOrEmail { get; set; } = string.Empty;
}

