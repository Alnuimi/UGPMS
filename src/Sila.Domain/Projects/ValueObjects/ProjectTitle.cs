using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing project title with validation
/// </summary>
public class ProjectTitle : ValueObject
{
    public string Value { get; private set; }
    private const int MinLength = 5;
    private const int MaxLength = 200;

    private ProjectTitle(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Project title cannot be null or empty", nameof(value));

        if (value.Length < MinLength)
            throw new ArgumentException($"Project title must be at least {MinLength} characters", nameof(value));

        if (value.Length > MaxLength)
            throw new ArgumentException($"Project title cannot exceed {MaxLength} characters", nameof(value));

        Value = value.Trim();
    }

    public static ProjectTitle Create(string value)
    {
        return new ProjectTitle(value);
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

