using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a discussion is pending department review
/// </summary>
public class DiscussionPendingReviewEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid DiscussionId { get; }
    public DateTimeOffset OccurredOn { get; }

    public DiscussionPendingReviewEvent(Guid projectId, Guid discussionId)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

