using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing join request type
/// </summary>
public class JoinRequestType : ValueObject
{
    public static readonly JoinRequestType ByLink = new(nameof(ByLink));
    public static readonly JoinRequestType ByInvitation = new(nameof(ByInvitation));

    public string Value { get; private set; }

    private JoinRequestType(string value)
    {
        Value = value;
    }

    public static JoinRequestType FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "bylink" => ByLink,
            "byinvitation" => ByInvitation,
            _ => throw new ArgumentException($"Invalid join request type: {value}", nameof(value))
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

