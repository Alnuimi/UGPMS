using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a permission directly assigned to a user (in addition to role permissions)
/// </summary>
public class UserPermission : BaseEntity
{
    public Guid UserId { get; private set; }
    public Guid PermissionId { get; private set; }
    public DateTime AssignedDate { get; private set; }

    private UserPermission() { } // For EF Core

    public UserPermission(Guid userId, Guid permissionId)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        UserId = userId;
        PermissionId = permissionId;
        AssignedDate = DateTime.UtcNow;
    }

    public UserPermission(Guid id, Guid userId, Guid permissionId, DateTime assignedDate) : base(id)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (permissionId == Guid.Empty)
            throw new ArgumentException("Permission ID cannot be empty", nameof(permissionId));

        UserId = userId;
        PermissionId = permissionId;
        AssignedDate = assignedDate;
    }
}

