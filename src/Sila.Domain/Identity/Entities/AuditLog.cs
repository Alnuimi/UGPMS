using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents an audit log entry for tracking changes in the system
/// </summary>
public class AuditLog : BaseEntity
{
    public Guid UserId { get; private set; }
    public string UserName { get; private set; } = string.Empty;
    public string Action { get; private set; } = string.Empty;
    public string TargetType { get; private set; } = string.Empty;
    public Guid? TargetId { get; private set; }
    public string TargetName { get; private set; } = string.Empty;
    public string? BeforeState { get; private set; }
    public string? AfterState { get; private set; }
    public string? IpAddress { get; private set; }
    public DateTimeOffset Timestamp { get; private set; }

    // Private constructor for EF Core
    private AuditLog() { }

    private AuditLog(
        Guid userId,
        string userName,
        string action,
        string targetType,
        Guid? targetId,
        string targetName,
        string? beforeState,
        string? afterState,
        string? ipAddress)
    {
        UserId = userId;
        UserName = userName;
        Action = action;
        TargetType = targetType;
        TargetId = targetId;
        TargetName = targetName;
        BeforeState = beforeState;
        AfterState = afterState;
        IpAddress = ipAddress;
        Timestamp = DateTimeOffset.UtcNow;
    }

    /// <summary>
    /// Factory method to create a new AuditLog entry
    /// </summary>
    public static AuditLog Create(
        Guid userId,
        string userName,
        string action,
        string targetType,
        Guid? targetId,
        string targetName,
        string? beforeState = null,
        string? afterState = null,
        string? ipAddress = null)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));
        if (string.IsNullOrWhiteSpace(userName))
            throw new ArgumentException("User name cannot be empty", nameof(userName));
        if (string.IsNullOrWhiteSpace(action))
            throw new ArgumentException("Action cannot be empty", nameof(action));
        if (string.IsNullOrWhiteSpace(targetType))
            throw new ArgumentException("Target type cannot be empty", nameof(targetType));

        return new AuditLog(userId, userName, action, targetType, targetId, targetName, beforeState, afterState, ipAddress);
    }
}

/// <summary>
/// Audit log action types
/// </summary>
public static class AuditActions
{
    // Role actions
    public const string RoleCreated = "role_created";
    public const string RoleUpdated = "role_updated";
    public const string RoleDeleted = "role_deleted";
    
    // Permission actions
    public const string PermissionAssigned = "permission_assigned";
    public const string PermissionRemoved = "permission_removed";
    
    // User role actions
    public const string UserRoleAssigned = "user_role_assigned";
    public const string UserRoleRemoved = "user_role_removed";
    
    // User permission actions
    public const string UserPermissionAssigned = "user_permission_assigned";
    public const string UserPermissionRemoved = "user_permission_removed";
}

/// <summary>
/// Audit log target types
/// </summary>
public static class AuditTargetTypes
{
    public const string Role = "role";
    public const string Permission = "permission";
    public const string User = "user";
}

