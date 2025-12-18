using MediatR;

namespace Sila.Application.Features.Identity.Roles.Commands.CreateRole;

public class CreateRoleCommand : IRequest<Guid>
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsSystemRole { get; set; } = false;
    public List<Guid> PermissionIds { get; set; } = new();
}

