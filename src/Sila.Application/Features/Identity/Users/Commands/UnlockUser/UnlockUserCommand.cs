using MediatR;

namespace Sila.Application.Features.Identity.Users.Commands.UnlockUser;

public class UnlockUserCommand : IRequest<Unit>
{
    public Guid UserId { get; set; }
}

