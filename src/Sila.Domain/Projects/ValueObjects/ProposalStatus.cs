using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing proposal status
/// </summary>
public class ProposalStatus : ValueObject
{
    public static readonly ProposalStatus Active = new(nameof(Active));
    public static readonly ProposalStatus Selected = new(nameof(Selected));
    public static readonly ProposalStatus Submitted = new(nameof(Submitted));
    public static readonly ProposalStatus UnderReview = new(nameof(UnderReview));
    public static readonly ProposalStatus DepartmentHeadApproved = new(nameof(DepartmentHeadApproved));
    public static readonly ProposalStatus Approved = new(nameof(Approved));
    public static readonly ProposalStatus Rejected = new(nameof(Rejected));
    public static readonly ProposalStatus Assigned = new(nameof(Assigned));
    public static readonly ProposalStatus Archived = new(nameof(Archived));

    public string Value { get; private set; }

    private ProposalStatus(string value)
    {
        Value = value;
    }

    public static ProposalStatus FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "active" => Active,
            "selected" => Selected,
            "submitted" => Submitted,
            "underreview" => UnderReview,
            "departmentheadapproved" => DepartmentHeadApproved,
            "approved" => Approved,
            "rejected" => Rejected,
            "assigned" => Assigned,
            "archived" => Archived,
            _ => throw new ArgumentException($"Invalid proposal status: {value}", nameof(value))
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

