using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing proposal type
/// </summary>
public class ProposalType : ValueObject
{
    public static readonly ProposalType General = new(nameof(General));
    public static readonly ProposalType TeamSpecific = new(nameof(TeamSpecific));

    public string Value { get; private set; }

    private ProposalType(string value)
    {
        Value = value;
    }

    public static ProposalType FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "general" => General,
            "teamspecific" => TeamSpecific,
            _ => throw new ArgumentException($"Invalid proposal type: {value}", nameof(value))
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

