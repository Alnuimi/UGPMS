namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing the status of a deliverable evaluation
/// </summary>
public class EvaluationStatus : IEquatable<EvaluationStatus>
{
    public string Value { get; }

    public static readonly EvaluationStatus Approved = new(nameof(Approved));
    public static readonly EvaluationStatus Rejected = new(nameof(Rejected));
    public static readonly EvaluationStatus RevisionRequested = new(nameof(RevisionRequested));

    private EvaluationStatus(string value)
    {
        Value = value;
    }

    public static EvaluationStatus FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "approved" => Approved,
            "rejected" => Rejected,
            "revisionrequested" => RevisionRequested,
            _ => throw new ArgumentException($"Invalid evaluation status: {value}")
        };
    }

    public bool Equals(EvaluationStatus? other)
    {
        if (other is null) return false;
        return Value == other.Value;
    }

    public override bool Equals(object? obj)
    {
        return obj is EvaluationStatus other && Equals(other);
    }

    public override int GetHashCode()
    {
        return Value.GetHashCode();
    }

    public override string ToString()
    {
        return Value;
    }

    public static bool operator ==(EvaluationStatus? left, EvaluationStatus? right)
    {
        if (left is null && right is null) return true;
        if (left is null || right is null) return false;
        return left.Equals(right);
    }

    public static bool operator !=(EvaluationStatus? left, EvaluationStatus? right)
    {
        return !(left == right);
    }
}

