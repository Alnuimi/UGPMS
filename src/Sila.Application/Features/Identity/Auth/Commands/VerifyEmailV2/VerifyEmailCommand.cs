using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmailV2;

public class VerifyEmailCommand : IRequest<Result>
{
    public string Email { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}