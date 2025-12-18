using MediatR;

namespace Sila.Application.Features.Identity.Roles.Commands.RemovePermission;

public class RemovePermissionCommand : IRequest<Unit>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }
}

