using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.ValueObjects;

/// <summary>
/// Value object representing verification method
/// </summary>
public class VerificationMethod : ValueObject
{
    public static readonly VerificationMethod Email = new(nameof(Email));
    public static readonly VerificationMethod WhatsApp = new(nameof(WhatsApp));

    public string Value { get; private set; }

    private VerificationMethod(string value)
    {
        Value = value;
    }

    public static VerificationMethod FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "email" => Email,
            "whatsapp" => WhatsApp,
            _ => throw new ArgumentException($"Invalid verification method: {value}", nameof(value))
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

