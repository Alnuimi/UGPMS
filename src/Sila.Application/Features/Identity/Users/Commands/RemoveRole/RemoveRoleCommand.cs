using MediatR;

namespace Sila.Application.Features.Identity.Users.Commands.RemoveRole;

public class RemoveRoleCommand : IRequest<Unit>
{
    public Guid UserId { get; set; }
    public Guid RoleId { get; set; }
}

