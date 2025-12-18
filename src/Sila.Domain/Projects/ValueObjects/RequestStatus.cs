using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing request status
/// </summary>
public class RequestStatus : ValueObject
{
    public static readonly RequestStatus Pending = new(nameof(Pending));
    public static readonly RequestStatus Approved = new(nameof(Approved));
    public static readonly RequestStatus Rejected = new(nameof(Rejected));

    public string Value { get; private set; }

    private RequestStatus(string value)
    {
        Value = value;
    }

    public static RequestStatus FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "pending" => Pending,
            "approved" => Approved,
            "rejected" => Rejected,
            _ => throw new ArgumentException($"Invalid request status: {value}", nameof(value))
        };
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

