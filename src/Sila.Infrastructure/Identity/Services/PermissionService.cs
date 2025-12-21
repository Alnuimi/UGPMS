using Sila.Application.Common.Interfaces;
using Sila.Domain.Identity.Repositories;

namespace Sila.Infrastructure.Identity.Services;

internal sealed class PermissionService : Sila.Application.Common.Interfaces.IPermissionService
{
    private readonly IUserRepository _userRepository;

    public PermissionService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<bool> HasPermissionAsync(Guid userId, string permissionName, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user == null)
            return false;

        // Check direct permissions
        var directPermissions = await _userRepository.GetUserDirectPermissionsAsync(userId, cancellationToken);
        if (directPermissions.Any(p => p == permissionName))
            return true;

        // Check role permissions
        var rolePermissions = await _userRepository.GetUserRolePermissionsAsync(userId, cancellationToken);
        if (rolePermissions.Any(p => p == permissionName))
            return true;

        return false;
    }

    public async Task<List<string>> GetUserPermissionsAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user == null)
            return new List<string>();

        var permissions = new HashSet<string>();

        // Add direct permissions
        var directPermissions = await _userRepository.GetUserDirectPermissionsAsync(userId, cancellationToken);
        foreach (var permission in directPermissions)
        {
            permissions.Add(permission);
        }

        // Add role permissions
        var rolePermissions = await _userRepository.GetUserRolePermissionsAsync(userId, cancellationToken);
        foreach (var permission in rolePermissions)
        {
            permissions.Add(permission);
        }

        return permissions.ToList();
    }

    public async Task<bool> HasRoleAsync(Guid userId, string roleName, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user == null)
            return false;

        var roles = await _userRepository.GetUserRoleNamesAsync(userId, cancellationToken);
        return roles.Any(r => r == roleName);
    }

    public async Task<List<string>> GetUserRolesAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user == null)
            return new List<string>();

        return await _userRepository.GetUserRoleNamesAsync(userId, cancellationToken);
    }
}

