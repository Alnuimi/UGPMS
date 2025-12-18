using MediatR;

namespace Sila.Application.Features.Identity.Users.Commands.AssignRole;

public class AssignRoleCommand : IRequest<Unit>
{
    public Guid UserId { get; set; }
    public Guid RoleId { get; set; }
}

