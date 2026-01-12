using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a new room is created
/// </summary>
public class RoomCreatedEvent : IDomainEvent
{
    public Guid RoomId { get; }
    public string RoomName { get; }
    public DateTimeOffset OccurredOn { get; }

    public RoomCreatedEvent(Guid roomId, string roomName, DateTimeOffset occurredOn)
    {
        RoomId = roomId;
        RoomName = roomName;
        OccurredOn = occurredOn;
    }
}

