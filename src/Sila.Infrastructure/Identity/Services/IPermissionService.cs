namespace Sila.Infrastructure.Identity.Services;

/// <summary>
/// Service for checking user permissions
/// </summary>
public interface IPermissionService
{
    Task<bool> HasPermissionAsync(Guid userId, string permissionName);
    Task<List<string>> GetUserPermissionsAsync(Guid userId);
    Task<bool> HasRoleAsync(Guid userId, string roleName);
    Task<List<string>> GetUserRolesAsync(Guid userId);
}

