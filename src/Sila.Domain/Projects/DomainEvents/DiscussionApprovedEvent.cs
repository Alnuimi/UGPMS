using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a discussion is approved by department head
/// </summary>
public class DiscussionApprovedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid DiscussionId { get; }
    public Guid ApprovedBy { get; }
    public DateTime ApprovedAt { get; }
    public DateTime ScheduledDate { get; }
    public DateTime OccurredOn { get; }

    public DiscussionApprovedEvent(
        Guid projectId,
        Guid discussionId,
        Guid approvedBy,
        DateTime approvedAt,
        DateTime scheduledDate)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        ApprovedBy = approvedBy;
        ApprovedAt = approvedAt;
        ScheduledDate = scheduledDate;
        OccurredOn = DateTime.UtcNow;
    }
}

