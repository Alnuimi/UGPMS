using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a room is activated
/// </summary>
public class RoomActivatedEvent : IDomainEvent
{
    public Guid RoomId { get; }
    public string RoomName { get; }
    public DateTimeOffset OccurredOn { get; }

    public RoomActivatedEvent(Guid roomId, string roomName, DateTimeOffset occurredOn)
    {
        RoomId = roomId;
        RoomName = roomName;
        OccurredOn = occurredOn;
    }
}

