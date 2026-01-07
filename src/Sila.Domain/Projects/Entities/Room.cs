using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a room/venue for discussion sessions
/// Aggregate Root for Facilities Bounded Context
/// </summary>
public class Room : AggregateRoot
{
    public string Name { get; private set; }
    public string? Location { get; private set; }
    public int Capacity { get; private set; }
    public TimeOnly? AvailableFrom { get; private set; }
    public TimeOnly? AvailableTo { get; private set; }
    public bool IsActive { get; private set; }

    // Private constructor for EF Core
    private Room()
    {
        Name = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private Room(string name, string? location, int capacity, TimeOnly? availableFrom = null, TimeOnly? availableTo = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Room name cannot be null or empty", nameof(name));

        if (capacity <= 0)
            throw new ArgumentException("Room capacity must be greater than zero", nameof(capacity));

        if (availableFrom.HasValue && availableTo.HasValue && availableFrom.Value >= availableTo.Value)
            throw new ArgumentException("AvailableFrom must be before AvailableTo", nameof(availableFrom));

        Name = name;
        Location = location;
        Capacity = capacity;
        AvailableFrom = availableFrom;
        AvailableTo = availableTo;
        IsActive = true;
    }

    // Private constructor for EF Core reconstruction
    private Room(Guid id, string name, string? location, int capacity, TimeOnly? availableFrom, TimeOnly? availableTo, bool isActive) : base(id)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Room name cannot be null or empty", nameof(name));

        if (capacity <= 0)
            throw new ArgumentException("Room capacity must be greater than zero", nameof(capacity));

        Name = name;
        Location = location;
        Capacity = capacity;
        AvailableFrom = availableFrom;
        AvailableTo = availableTo;
        IsActive = isActive;
    }

    /// <summary>
    /// Factory method to create a new Room
    /// </summary>
    public static Room Create(string name, string? location, int capacity, TimeOnly? availableFrom = null, TimeOnly? availableTo = null)
    {
        var room = new Room(name, location, capacity, availableFrom, availableTo);
        room.AddDomainEvent(new RoomCreatedEvent(room.Id, room.Name, DateTime.UtcNow));
        return room;
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Room Reconstruct(Guid id, string name, string? location, int capacity, TimeOnly? availableFrom, TimeOnly? availableTo, bool isActive)
    {
        return new Room(id, name, location, capacity, availableFrom, availableTo, isActive);
    }

    /// <summary>
    /// Update room name
    /// </summary>
    public void UpdateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Room name cannot be null or empty", nameof(name));

        Name = name;
        MarkAsUpdated();
    }

    /// <summary>
    /// Update room location
    /// </summary>
    public void UpdateLocation(string? location)
    {
        Location = location;
        MarkAsUpdated();
    }

    /// <summary>
    /// Update room capacity
    /// </summary>
    public void UpdateCapacity(int capacity)
    {
        if (capacity <= 0)
            throw new ArgumentException("Room capacity must be greater than zero", nameof(capacity));

        Capacity = capacity;
        MarkAsUpdated();
    }

    /// <summary>
    /// Update available time range
    /// </summary>
    public void UpdateAvailableTime(TimeOnly? availableFrom, TimeOnly? availableTo)
    {
        if (availableFrom.HasValue && availableTo.HasValue && availableFrom.Value >= availableTo.Value)
            throw new ArgumentException("AvailableFrom must be before AvailableTo", nameof(availableFrom));

        AvailableFrom = availableFrom;
        AvailableTo = availableTo;
        MarkAsUpdated();
    }

    /// <summary>
    /// Activate the room
    /// </summary>
    public void Activate()
    {
        if (IsActive)
            return;

        IsActive = true;
        MarkAsUpdated();
        AddDomainEvent(new RoomActivatedEvent(Id, Name, DateTime.UtcNow));
    }

    /// <summary>
    /// Deactivate the room (e.g., for maintenance)
    /// </summary>
    public void Deactivate()
    {
        if (!IsActive)
            return;

        IsActive = false;
        MarkAsUpdated();
        AddDomainEvent(new RoomDeactivatedEvent(Id, Name, DateTime.UtcNow));
    }

    /// <summary>
    /// Check if the room is available at a specific date and time
    /// Business rule: Room must be active and within available time range
    /// </summary>
    public bool IsAvailableAt(DateTime dateTime)
    {
        if (!IsActive)
            return false;

        // If no time restrictions, room is available
        if (!AvailableFrom.HasValue || !AvailableTo.HasValue)
            return true;

        var time = TimeOnly.FromDateTime(dateTime);
        return time >= AvailableFrom.Value && time <= AvailableTo.Value;
    }

    /// <summary>
    /// Check if the room has sufficient capacity for the number of people
    /// </summary>
    public bool HasSufficientCapacity(int numberOfPeople)
    {
        return Capacity >= numberOfPeople;
    }
}

