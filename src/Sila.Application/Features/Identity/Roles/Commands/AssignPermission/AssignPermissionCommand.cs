using MediatR;

namespace Sila.Application.Features.Identity.Roles.Commands.AssignPermission;

public class AssignPermissionCommand : IRequest<Unit>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }
}

