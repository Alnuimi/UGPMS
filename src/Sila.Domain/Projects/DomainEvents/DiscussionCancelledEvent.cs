using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a discussion is cancelled
/// </summary>
public class DiscussionCancelledEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid DiscussionId { get; }
    public Guid CancelledBy { get; }
    public string? Reason { get; }
    public DateTimeOffset OccurredOn { get; }

    public DiscussionCancelledEvent(
        Guid projectId,
        Guid discussionId,
        Guid cancelledBy,
        string? reason = null)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        CancelledBy = cancelledBy;
        Reason = reason;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

