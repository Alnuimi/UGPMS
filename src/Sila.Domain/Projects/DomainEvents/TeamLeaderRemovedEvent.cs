using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team leader is removed
/// </summary>
public class TeamLeaderRemovedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid LeaderId { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamLeaderRemovedEvent(
        Guid teamId,
        Guid leaderId,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        LeaderId = leaderId;
        OccurredOn = occurredOn;
    }
}

