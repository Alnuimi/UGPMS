using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.ValueObjects;

/// <summary>
/// Value object representing department team settings
/// </summary>
public class DepartmentTeamSettings : ValueObject
{
    public int DefaultMaxMembers { get; private set; }

    private DepartmentTeamSettings()
    {
        // For EF Core
        DefaultMaxMembers = 5;
    }

    private DepartmentTeamSettings(int defaultMaxMembers)
    {
        if (defaultMaxMembers < 1)
            throw new ArgumentException("DefaultMaxMembers must be at least 1", nameof(defaultMaxMembers));

        DefaultMaxMembers = defaultMaxMembers;
    }

    /// <summary>
    /// Factory method to create DepartmentTeamSettings
    /// </summary>
    public static DepartmentTeamSettings Create(int defaultMaxMembers)
    {
        return new DepartmentTeamSettings(defaultMaxMembers);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static DepartmentTeamSettings Reconstruct(int defaultMaxMembers)
    {
        return new DepartmentTeamSettings(defaultMaxMembers);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return DefaultMaxMembers;
    }
}

