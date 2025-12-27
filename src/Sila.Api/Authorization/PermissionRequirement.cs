using Microsoft.AspNetCore.Authorization;

namespace Sila.Api.Authorization;

public class PermissionRequirement : IAuthorizationRequirement
{
    public string PermissionName { get; }
    public PermissionRequirement(string permissionName)
    {
        if (string.IsNullOrWhiteSpace(permissionName))
            throw new ArgumentException("Permission name cannot be empty", nameof(permissionName));
        
        PermissionName = permissionName;
    }
}