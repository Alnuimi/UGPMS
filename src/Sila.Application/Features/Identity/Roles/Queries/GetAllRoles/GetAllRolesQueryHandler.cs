using MediatR;
using Sila.Application.Features.Identity.Roles.Dtos;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Queries.GetAllRoles;

internal sealed class GetAllRolesQueryHandler : IRequestHandler<GetAllRolesQuery, Result<List<RoleDto>>>
{
    private readonly IRoleRepository _roleRepository;
    private readonly IPermissionRepository _permissionRepository;

    public GetAllRolesQueryHandler(
        IRoleRepository roleRepository,
        IPermissionRepository permissionRepository)
    {
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
    }

    public async Task<Result<List<RoleDto>>> Handle(GetAllRolesQuery request, CancellationToken cancellationToken)
    {
        var roles = await _roleRepository.GetAllAsync(cancellationToken);
        var result = new List<RoleDto>();

        foreach (var role in roles)
        {
            var roleWithPermissions = await _roleRepository.GetByIdWithPermissionsAsync(role.Id, cancellationToken);
            var permissionNames = new List<string>();

            if (roleWithPermissions != null)
            {
                foreach (var rolePermission in roleWithPermissions.RolePermissions)
                {
                    var permission = await _permissionRepository.GetByIdAsync(rolePermission.PermissionId, cancellationToken);
                    if (permission != null)
                    {
                        permissionNames.Add(permission.Name);
                    }
                }
            }

            result.Add(new RoleDto
            {
                Id = role.Id,
                Name = role.Name,
                Description = role.Description,
                IsSystemRole = role.IsSystemRole,
                Permissions = permissionNames
            });
        }

        return Result.Success(result);
    }
}

