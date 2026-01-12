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
    public DateTimeOffset ApprovedAt { get; }
    public DateTimeOffset ScheduledDate { get; }
    public DateTimeOffset OccurredOn { get; }

    public DiscussionApprovedEvent(
        Guid projectId,
        Guid discussionId,
        Guid approvedBy,
        DateTimeOffset approvedAt,
        DateTimeOffset scheduledDate)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        ApprovedBy = approvedBy;
        ApprovedAt = approvedAt;
        ScheduledDate = scheduledDate;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

