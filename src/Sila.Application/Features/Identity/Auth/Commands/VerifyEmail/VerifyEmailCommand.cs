using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmail;

public class VerifyEmailCommand : IRequest<Result>
{
    public string Token { get; set; } = string.Empty;
}

