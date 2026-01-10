using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing discussion status
/// Encapsulates the state of a discussion committee and its valid transitions
/// </summary>
public class DiscussionStatus : ValueObject
{
    public static readonly DiscussionStatus Proposed = new(nameof(Proposed));
    public static readonly DiscussionStatus PendingDepartmentReview = new(nameof(PendingDepartmentReview));
    public static readonly DiscussionStatus Approved = new(nameof(Approved));
    public static readonly DiscussionStatus Cancelled = new(nameof(Cancelled));

    public string Value { get; private set; }

    private DiscussionStatus(string value)
    {
        Value = value;
    }

    /// <summary>
    /// Create DiscussionStatus from string value
    /// </summary>
    public static DiscussionStatus FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "proposed" => Proposed,
            "pendingdepartmentreview" => PendingDepartmentReview,
            "approved" => Approved,
            "cancelled" => Cancelled,
            _ => throw new ArgumentException($"Invalid discussion status: {value}", nameof(value))
        };
    }

    /// <summary>
    /// Validate if a string value is a valid discussion status
    /// </summary>
    public static bool IsValid(string value)
    {
        return value.ToLowerInvariant() is "proposed" or "pendingdepartmentreview" or 
               "approved" or "cancelled";
    }

    /// <summary>
    /// Check if a status transition is valid according to business rules
    /// </summary>
    public bool CanTransitionTo(DiscussionStatus newStatus)
    {
        return Value switch
        {
            "Proposed" => newStatus.Value is "PendingDepartmentReview" or "Proposed",
            "PendingDepartmentReview" => newStatus.Value is "Approved" or "Cancelled" or "PendingDepartmentReview",
            "Approved" => newStatus.Value is "Cancelled" or "Approved",
            "Cancelled" => false, // Cannot transition from cancelled
            _ => false
        };
    }

    /// <summary>
    /// Check if the discussion can be changed (date/committee/room)
    /// </summary>
    public bool CanBeChanged()
    {
        return Value is "Proposed" or "PendingDepartmentReview" or "Approved";
    }

    /// <summary>
    /// Check if the discussion can be cancelled
    /// </summary>
    public bool CanBeCancelled()
    {
        return Value is "Proposed" or "PendingDepartmentReview" or "Approved";
    }

    /// <summary>
    /// Check if the discussion requires department head approval for changes
    /// </summary>
    public bool RequiresDepartmentHeadApprovalForChange()
    {
        return Value is "PendingDepartmentReview" or "Approved";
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

