using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a discussion is proposed
/// </summary>
public class DiscussionProposedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid DiscussionId { get; }
    public DateTimeOffset ProposedDate { get; }
    public Guid ChairpersonId { get; }
    public List<Guid> MemberIds { get; }
    public Guid? RoomId { get; }
    public Guid ProposedBy { get; }
    public DateTimeOffset OccurredOn { get; }

    public DiscussionProposedEvent(
        Guid projectId,
        Guid discussionId,
        DateTimeOffset proposedDate,
        Guid chairpersonId,
        List<Guid> memberIds,
        Guid? roomId,
        Guid proposedBy)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        ProposedDate = proposedDate;
        ChairpersonId = chairpersonId;
        MemberIds = memberIds ?? new List<Guid>();
        RoomId = roomId;
        ProposedBy = proposedBy;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

