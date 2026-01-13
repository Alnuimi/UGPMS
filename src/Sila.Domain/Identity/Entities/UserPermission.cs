using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a permission directly assigned to a user (in addition to role permissions)
/// </summary>
public class UserPermission : BaseEntity
{
    public Guid UserId { get; private set; }
    public Guid PermissionId { get; private set; }
    public DateTimeOffset AssignedDate { get; private set; }

    // Private constructor for EF Core
    private UserPermission() { }

    // Private constructor - only accessible through factory methods
    private UserPermission(Guid userId, Guid permissionId)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        UserId = userId;
        PermissionId = permissionId;
        AssignedDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private UserPermission(Guid id, Guid userId, Guid permissionId, DateTimeOffset assignedDate) : base(id)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        UserId = userId;
        PermissionId = permissionId;
        AssignedDate = assignedDate;
    }

    /// <summary>
    /// Factory method to create a new UserPermission
    /// </summary>
    public static UserPermission Create(Guid userId, Guid permissionId)
    {
        return new UserPermission(userId, permissionId);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static UserPermission Reconstruct(Guid id, Guid userId, Guid permissionId, DateTimeOffset assignedDate)
    {
        return new UserPermission(id, userId, permissionId, assignedDate);
    }
}

