using MediatR;
using Sila.Application.Features.Identity.Roles.Dtos;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Roles.Queries.GetRoleById;

internal sealed class GetRoleByIdQueryHandler : IRequestHandler<GetRoleByIdQuery, RoleDetailDto?>
{
    private readonly IRoleRepository _roleRepository;
    private readonly IPermissionRepository _permissionRepository;

    public GetRoleByIdQueryHandler(
        IRoleRepository roleRepository,
        IPermissionRepository permissionRepository)
    {
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
    }

    public async Task<RoleDetailDto?> Handle(GetRoleByIdQuery request, CancellationToken cancellationToken)
    {
        var role = await _roleRepository.GetByIdWithPermissionsAsync(request.Id, cancellationToken);
        if (role == null)
        {
            return null;
        }

        var permissions = new List<PermissionDto>();
        foreach (var rolePermission in role.RolePermissions)
        {
            var permission = await _permissionRepository.GetByIdAsync(rolePermission.PermissionId, cancellationToken);
            if (permission != null)
            {
                permissions.Add(new PermissionDto
                {
                    Id = permission.Id,
                    Name = permission.Name,
                    Description = permission.Description,
                    Category = permission.Category
                });
            }
        }

        return new RoleDetailDto
        {
            Id = role.Id,
            Name = role.Name,
            Description = role.Description,
            IsSystemRole = role.IsSystemRole,
            Permissions = permissions
        };
    }
}

