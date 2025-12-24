using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team leader is removed
/// </summary>
public class TeamLeaderRemovedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid LeaderId { get; }
    public DateTime OccurredOn { get; }

    public TeamLeaderRemovedEvent(
        Guid teamId,
        Guid leaderId,
        DateTime removedDate)
    {
        TeamId = teamId;
        LeaderId = leaderId;
        OccurredOn = DateTime.UtcNow;
    }
}

