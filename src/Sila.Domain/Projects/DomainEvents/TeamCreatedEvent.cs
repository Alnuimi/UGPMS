using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team is created
/// </summary>
public class TeamCreatedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid? LeaderId { get; }
    public string JoinLink { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamCreatedEvent(
        Guid teamId,
        Guid? leaderId,
        string joinLink,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        LeaderId = leaderId;
        JoinLink = joinLink;
        OccurredOn = occurredOn;
    }
}

