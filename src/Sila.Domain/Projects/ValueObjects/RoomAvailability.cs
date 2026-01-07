using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing room availability status
/// </summary>
public class RoomAvailability : ValueObject
{
    public static readonly RoomAvailability Available = new(nameof(Available));
    public static readonly RoomAvailability Reserved = new(nameof(Reserved));
    public static readonly RoomAvailability Maintenance = new(nameof(Maintenance));

    public string Value { get; private set; }

    private RoomAvailability(string value)
    {
        Value = value;
    }

    /// <summary>
    /// Create RoomAvailability from string value
    /// </summary>
    public static RoomAvailability FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "available" => Available,
            "reserved" => Reserved,
            "maintenance" => Maintenance,
            _ => throw new ArgumentException($"Invalid room availability: {value}", nameof(value))
        };
    }

    /// <summary>
    /// Validate if a string value is a valid room availability
    /// </summary>
    public static bool IsValid(string value)
    {
        return value.ToLowerInvariant() is "available" or "reserved" or "maintenance";
    }

    /// <summary>
    /// Check if the room can be reserved
    /// </summary>
    public bool CanBeReserved()
    {
        return Value == "Available";
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Value;
    }

    public override string ToString()
    {
        return Value;
    }
}

