using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team increase request is created
/// </summary>
public class TeamIncreaseRequestCreatedEvent : IDomainEvent
{
    public Guid RequestId { get; }
    public Guid TeamId { get; }
    public Guid RequestedBy { get; }
    public int RequestedCapacity { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamIncreaseRequestCreatedEvent(
        Guid requestId,
        Guid teamId,
        Guid requestedBy,
        int requestedCapacity,
        DateTimeOffset occurredOn)
    {
        RequestId = requestId;
        TeamId = teamId;
        RequestedBy = requestedBy;
        RequestedCapacity = requestedCapacity;
        OccurredOn = occurredOn;
    }
}

