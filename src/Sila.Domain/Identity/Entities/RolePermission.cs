using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a permission assigned to a role
/// </summary>
public class RolePermission : BaseEntity
{
    public Guid RoleId { get; private set; }
    public Guid PermissionId { get; private set; }

    private RolePermission() { } // For EF Core

    public RolePermission(Guid roleId, Guid permissionId)
    {
        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        RoleId = roleId;
        PermissionId = permissionId;
    }

    public RolePermission(Guid id, Guid roleId, Guid permissionId) : base(id)
    {
        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        RoleId = roleId;
        PermissionId = permissionId;
    }
}

