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
    public DateTime OccurredOn { get; }

    public TeamCreatedEvent(
        Guid teamId,
        Guid? leaderId,
        string joinLink,
        DateTime createdDate)
    {
        TeamId = teamId;
        LeaderId = leaderId;
        JoinLink = joinLink;
        OccurredOn = DateTime.UtcNow;
    }
}

