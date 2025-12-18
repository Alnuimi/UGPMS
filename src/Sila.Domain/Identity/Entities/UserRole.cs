using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a role assigned to a user
/// </summary>
public class UserRole : BaseEntity
{
    public Guid UserId { get; private set; }
    public Guid RoleId { get; private set; }
    public DateTime AssignedDate { get; private set; }

    private UserRole() { } // For EF Core

    public UserRole(Guid userId, Guid roleId)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        UserId = userId;
        RoleId = roleId;
        AssignedDate = DateTime.UtcNow;
    }

    public UserRole(Guid id, Guid userId, Guid roleId, DateTime assignedDate) : base(id)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        UserId = userId;
        RoleId = roleId;
        AssignedDate = assignedDate;
    }
}

