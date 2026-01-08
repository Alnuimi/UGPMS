using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerificationCode;

public class VerificationCodeRequestCommand : IRequest<Result>
{
    public string Email { get; init; }
}