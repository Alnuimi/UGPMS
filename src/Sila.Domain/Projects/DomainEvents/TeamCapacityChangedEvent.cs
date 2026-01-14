using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when team capacity is changed
/// </summary>
public class TeamCapacityChangedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public int OldCapacity { get; }
    public int NewCapacity { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamCapacityChangedEvent(
        Guid teamId,
        int oldCapacity,
        int newCapacity,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        OldCapacity = oldCapacity;
        NewCapacity = newCapacity;
        OccurredOn = occurredOn;
    }
}

