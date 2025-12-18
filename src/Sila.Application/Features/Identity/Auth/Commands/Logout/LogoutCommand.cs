using MediatR;

namespace Sila.Application.Features.Identity.Auth.Commands.Logout;

public class LogoutCommand : IRequest<Unit>
{
    public Guid UserId { get; set; }
    public string? RefreshToken { get; set; }
}

