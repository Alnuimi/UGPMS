using System.Collections.Generic;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a role in the system
/// </summary>
public class Role : BaseEntity
{
    private readonly List<RolePermission> _rolePermissions = new();

    public string Name { get; private set; }
    public string Description { get; private set; }
    public bool IsSystemRole { get; private set; }

    public IReadOnlyCollection<RolePermission> RolePermissions => _rolePermissions.AsReadOnly();

    // Private constructor for EF Core
    private Role()
    {
        Name = string.Empty;
        Description = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private Role(string name, string description, bool isSystemRole = false)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Role name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Role description cannot be null or empty", nameof(description));

        Name = name;
        Description = description;
        IsSystemRole = isSystemRole;
    }

    // Private constructor for EF Core reconstruction
    private Role(Guid id, string name, string description, bool isSystemRole = false) : base(id)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Role name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Role description cannot be null or empty", nameof(description));

        Name = name;
        Description = description;
        IsSystemRole = isSystemRole;
    }

    /// <summary>
    /// Factory method to create a new Role
    /// </summary>
    public static Role Create(string name, string description, bool isSystemRole = false)
    {
        return new Role(name, description, isSystemRole);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Role Reconstruct(Guid id, string name, string description, bool isSystemRole = false)
    {
        return new Role(id, name, description, isSystemRole);
    }

    public void UpdateDescription(string description)
    {
        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Role description cannot be null or empty", nameof(description));

        Description = description;
        MarkAsUpdated();
    }

    public void AddPermission(RolePermission rolePermission)
    {
        if (rolePermission == null)
            throw new ArgumentNullException(nameof(rolePermission));

        if (_rolePermissions.Any(rp => rp.PermissionId == rolePermission.PermissionId))
            throw new InvalidOperationException("Permission already assigned to this role");

        _rolePermissions.Add(rolePermission);
        // MarkAsUpdated();
    }

    public void RemovePermission(Guid permissionId)
    {
        var rolePermission = _rolePermissions.FirstOrDefault(rp => rp.PermissionId == permissionId);
        if (rolePermission == null)
            throw new InvalidOperationException("Permission not found in this role");

        _rolePermissions.Remove(rolePermission);
        MarkAsUpdated();
    }
}

