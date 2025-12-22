using Sila.Domain.SharedKernel;

namespace Sila.Domain.Common.ValueObjects;

/// <summary>
/// Value object representing user type
/// </summary>
public class UserType : ValueObject
{
    public static readonly UserType Student = new(nameof(Student));
    public static readonly UserType Staff = new(nameof(Staff));
    public static readonly UserType Admin = new(nameof(Admin));

    public string Value { get; private set; }

    private UserType(string value)
    {
        Value = value;
    }

    public static UserType FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "student" => Student,
            "staff" => Staff,
            "admin" => Admin,
            _ => throw new ArgumentException($"Invalid user type: {value}", nameof(value))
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

