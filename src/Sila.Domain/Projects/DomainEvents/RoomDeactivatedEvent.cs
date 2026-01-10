using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a room is deactivated
/// </summary>
public class RoomDeactivatedEvent : IDomainEvent
{
    public Guid RoomId { get; }
    public string RoomName { get; }
    public DateTime OccurredOn { get; }

    public RoomDeactivatedEvent(Guid roomId, string roomName, DateTime occurredOn)
    {
        RoomId = roomId;
        RoomName = roomName;
        OccurredOn = occurredOn;
    }
}

