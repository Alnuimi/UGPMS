using Sila.Domain.Common.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Common.Entities;

/// <summary>
/// Represents a notification
/// </summary>
public class Notification : BaseEntity
{
    public Guid UserId { get; private set; }
    public UserType UserType { get; private set; }
    public string Title { get; private set; }
    public string Message { get; private set; }
    public NotificationType Type { get; private set; }
    public bool IsRead { get; private set; }
    public Guid? RelatedEntityId { get; private set; }
    public string? RelatedEntityType { get; private set; }

    // Private constructor for EF Core
    private Notification()
    {
        Title = string.Empty;
        Message = string.Empty;
        UserType = ValueObjects.UserType.Student;
        Type = ValueObjects.NotificationType.General;
    }

    // Private constructor - only accessible through factory methods
    private Notification(Guid userId, UserType userType, string title, string message, NotificationType type, Guid? relatedEntityId = null, string? relatedEntityType = null)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (userType == null)
            throw new ArgumentNullException(nameof(userType));

        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (string.IsNullOrWhiteSpace(message))
            throw new ArgumentException("Message cannot be null or empty", nameof(message));

        if (type == null)
            throw new ArgumentNullException(nameof(type));

        UserId = userId;
        UserType = userType;
        Title = title;
        Message = message;
        Type = type;
        IsRead = false;
        RelatedEntityId = relatedEntityId;
        RelatedEntityType = relatedEntityType;
    }

    // Private constructor for EF Core reconstruction
    private Notification(Guid id, Guid userId, UserType userType, string title, string message, NotificationType type, bool isRead, Guid? relatedEntityId = null, string? relatedEntityType = null) : base(id)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (userType == null)
            throw new ArgumentNullException(nameof(userType));

        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (string.IsNullOrWhiteSpace(message))
            throw new ArgumentException("Message cannot be null or empty", nameof(message));

        if (type == null)
            throw new ArgumentNullException(nameof(type));

        UserId = userId;
        UserType = userType;
        Title = title;
        Message = message;
        Type = type;
        IsRead = isRead;
        RelatedEntityId = relatedEntityId;
        RelatedEntityType = relatedEntityType;
    }

    /// <summary>
    /// Factory method to create a new Notification
    /// </summary>
    public static Notification Create(Guid userId, UserType userType, string title, string message, NotificationType type, Guid? relatedEntityId = null, string? relatedEntityType = null)
    {
        return new Notification(userId, userType, title, message, type, relatedEntityId, relatedEntityType);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Notification Reconstruct(Guid id, Guid userId, UserType userType, string title, string message, NotificationType type, bool isRead, Guid? relatedEntityId = null, string? relatedEntityType = null)
    {
        return new Notification(id, userId, userType, title, message, type, isRead, relatedEntityId, relatedEntityType);
    }

    public void MarkAsRead()
    {
        if (IsRead)
            return;

        IsRead = true;
        MarkAsUpdated();
    }

    public void MarkAsUnread()
    {
        if (!IsRead)
            return;

        IsRead = false;
        MarkAsUpdated();
    }

    /// <summary>
    /// Update UserId for notifications that were created with StaffId/StudentId
    /// This is used when a user creates an account after notifications were sent
    /// </summary>
    public void UpdateUserId(Guid newUserId)
    {
        if (newUserId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(newUserId));

        if (UserId == newUserId)
            return; // Already correct

        UserId = newUserId;
        MarkAsUpdated();
    }
}

