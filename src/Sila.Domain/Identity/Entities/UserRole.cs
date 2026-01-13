using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a role assigned to a user
/// </summary>
public class UserRole : BaseEntity
{
    public Guid UserId { get; private set; }
    public Guid RoleId { get; private set; }
    public DateTimeOffset AssignedDate { get; private set; }

    // Private constructor for EF Core
    private UserRole() { }

    // Private constructor - only accessible through factory methods
    private UserRole(Guid userId, Guid roleId)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        UserId = userId;
        RoleId = roleId;
        AssignedDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private UserRole(Guid id, Guid userId, Guid roleId, DateTimeOffset assignedDate) : base(id)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (roleId == Guid.Empty)
            throw new ArgumentException("Role ID cannot be empty", nameof(roleId));

        UserId = userId;
        RoleId = roleId;
        AssignedDate = assignedDate;
    }

    /// <summary>
    /// Factory method to create a new UserRole
    /// </summary>
    public static UserRole Create(Guid userId, Guid roleId)
    {
        return new UserRole(userId, roleId);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static UserRole Reconstruct(Guid id, Guid userId, Guid roleId, DateTimeOffset assignedDate)
    {
        return new UserRole(id, userId, roleId, assignedDate);
    }
}

