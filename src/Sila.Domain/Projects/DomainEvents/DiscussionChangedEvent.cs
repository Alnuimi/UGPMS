using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a discussion date/time/committee/room is changed
/// </summary>
public class DiscussionChangedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid DiscussionId { get; }
    public DateTimeOffset? OldDate { get; }
    public DateTimeOffset? NewDate { get; }
    public Guid? OldRoomId { get; }
    public Guid? NewRoomId { get; }
    public Guid ChangedBy { get; }
    public string? Reason { get; }
    public DateTimeOffset OccurredOn { get; }

    public DiscussionChangedEvent(
        Guid projectId,
        Guid discussionId,
        DateTimeOffset? oldDate,
        DateTimeOffset? newDate,
        Guid? oldRoomId,
        Guid? newRoomId,
        Guid changedBy,
        string? reason = null)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        OldDate = oldDate;
        NewDate = newDate;
        OldRoomId = oldRoomId;
        NewRoomId = newRoomId;
        ChangedBy = changedBy;
        Reason = reason;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

