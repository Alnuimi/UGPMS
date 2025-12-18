using MediatR;

namespace Sila.Application.Features.Identity.Users.Commands.LockUser;

public class LockUserCommand : IRequest<Unit>
{
    public Guid UserId { get; set; }
}

