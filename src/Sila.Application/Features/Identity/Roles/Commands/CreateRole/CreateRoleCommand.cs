using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Commands.CreateRole;

public class CreateRoleCommand : IRequest<Result<Guid>>
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsSystemRole { get; set; } = false;
    public List<Guid> PermissionIds { get; set; } = new();
}

