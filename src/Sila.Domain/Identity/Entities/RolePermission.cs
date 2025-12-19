using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a permission assigned to a role
/// </summary>
public class RolePermission : BaseEntity
{
    public Guid RoleId { get; private set; }
    public Guid PermissionId { get; private set; }

    // Private constructor for EF Core
    private RolePermission() { }

    // Private constructor - only accessible through factory methods
    private RolePermission(Guid roleId, Guid permissionId)
    {
        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        RoleId = roleId;
        PermissionId = permissionId;
    }

    // Private constructor for EF Core reconstruction
    private RolePermission(Guid id, Guid roleId, Guid permissionId) : base(id)
    {
        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        RoleId = roleId;
        PermissionId = permissionId;
    }

    /// <summary>
    /// Factory method to create a new RolePermission
    /// </summary>
    public static RolePermission Create(Guid roleId, Guid permissionId)
    {
        return new RolePermission(roleId, permissionId);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static RolePermission Reconstruct(Guid id, Guid roleId, Guid permissionId)
    {
        return new RolePermission(id, roleId, permissionId);
    }
}

