using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.ValueObjects;

/// <summary>
/// Value object representing user status
/// </summary>
public class UserStatus : ValueObject
{
    public static readonly UserStatus Active = new(nameof(Active));
    public static readonly UserStatus Inactive = new(nameof(Inactive));
    public static readonly UserStatus Locked = new(nameof(Locked));

    public string Value { get; private set; }

    private UserStatus(string value)
    {
        Value = value;
    }

    public static UserStatus FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "active" => Active,
            "inactive" => Inactive,
            "locked" => Locked,
            _ => throw new ArgumentException($"Invalid user status: {value}", nameof(value))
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

