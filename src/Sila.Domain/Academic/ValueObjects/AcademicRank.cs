using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.ValueObjects;

/// <summary>
/// Value object representing academic rank
/// </summary>
public class AcademicRank : ValueObject
{
    public static readonly AcademicRank Professor = new(nameof(Professor));
    public static readonly AcademicRank AssociateProfessor = new(nameof(AssociateProfessor));
    public static readonly AcademicRank AssistantProfessor = new(nameof(AssistantProfessor));
    public static readonly AcademicRank Lecturer = new(nameof(Lecturer));
    public static readonly AcademicRank TeachingAssistant = new(nameof(TeachingAssistant));

    public string Value { get; private set; }

    private AcademicRank(string value)
    {
        Value = value;
    }

    public static AcademicRank FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "professor" => Professor,
            "associateprofessor" => AssociateProfessor,
            "assistantprofessor" => AssistantProfessor,
            "lecturer" => Lecturer,
            "teachingassistant" => TeachingAssistant,
            _ => throw new ArgumentException($"Invalid academic rank: {value}", nameof(value))
        };
    }

    public static bool IsValid(string value)
    {
        return value.ToLowerInvariant() is "professor" or "associateprofessor" or 
               "assistantprofessor" or "lecturer" or "teachingassistant";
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

