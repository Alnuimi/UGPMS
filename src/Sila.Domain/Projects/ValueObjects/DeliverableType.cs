using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing deliverable type
/// </summary>
public class DeliverableType : ValueObject
{
    public static readonly DeliverableType Report = new(nameof(Report));
    public static readonly DeliverableType Presentation = new(nameof(Presentation));
    public static readonly DeliverableType Code = new(nameof(Code));
    public static readonly DeliverableType Documentation = new(nameof(Documentation));
    public static readonly DeliverableType Other = new(nameof(Other));

    public string Value { get; private set; }

    private DeliverableType(string value)
    {
        Value = value;
    }

    public static DeliverableType FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "report" => Report,
            "presentation" => Presentation,
            "code" => Code,
            "documentation" => Documentation,
            "other" => Other,
            _ => throw new ArgumentException($"Invalid deliverable type: {value}", nameof(value))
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

