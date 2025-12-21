using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.Logout;

public class LogoutCommand : IRequest<Result>
{
    public Guid UserId { get; set; }
    public string? RefreshToken { get; set; }
}

