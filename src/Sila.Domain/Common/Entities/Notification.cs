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

    private Notification()
    {
        Title = string.Empty;
        Message = string.Empty;
        UserType = ValueObjects.UserType.Student;
        Type = ValueObjects.NotificationType.General;
    } // For EF Core

    public Notification(Guid userId, UserType userType, string title, string message, NotificationType type, Guid? relatedEntityId = null, string? relatedEntityType = null)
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

    public Notification(Guid id, Guid userId, UserType userType, string title, string message, NotificationType type, bool isRead, Guid? relatedEntityId = null, string? relatedEntityType = null) : base(id)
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
}

