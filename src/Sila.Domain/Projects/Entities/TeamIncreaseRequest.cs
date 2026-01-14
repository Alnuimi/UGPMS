using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a request to increase team capacity
/// Aggregate Root
/// </summary>
public class TeamIncreaseRequest : AggregateRoot
{
    public Guid TeamId { get; private set; }
    public Guid RequestedBy { get; private set; } // StudentId
    public string Reason { get; private set; }
    public int RequestedCapacity { get; private set; }
    public RequestStatus Status { get; private set; }
    public Guid? ApprovedBy { get; private set; } // StaffId
    public DateTimeOffset? ApprovedAt { get; private set; }
    public Guid? RejectedBy { get; private set; } // StaffId
    public DateTimeOffset? RejectedAt { get; private set; }
    public string? RejectionReason { get; private set; }
    public int? FinalCapacity { get; private set; } // Set when approved

    // Private constructor for EF Core
    private TeamIncreaseRequest()
    {
        Reason = string.Empty;
        Status = RequestStatus.Pending;
    }

    // Private constructor - only accessible through factory methods
    private TeamIncreaseRequest(Guid teamId, Guid requestedBy, string reason, int requestedCapacity)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (requestedBy == Guid.Empty)
            throw new ArgumentException("RequestedBy cannot be empty", nameof(requestedBy));

        if (string.IsNullOrWhiteSpace(reason))
            throw new ArgumentException("Reason cannot be null or empty", nameof(reason));

        if (reason.Length > 500)
            throw new ArgumentException("Reason cannot exceed 500 characters", nameof(reason));

        if (requestedCapacity < 1)
            throw new ArgumentException("RequestedCapacity must be at least 1", nameof(requestedCapacity));

        TeamId = teamId;
        RequestedBy = requestedBy;
        Reason = reason;
        RequestedCapacity = requestedCapacity;
        Status = RequestStatus.Pending;
    }

    // Private constructor for EF Core reconstruction
    private TeamIncreaseRequest(
        Guid id,
        Guid teamId,
        Guid requestedBy,
        string reason,
        int requestedCapacity,
        RequestStatus status,
        Guid? approvedBy,
        DateTimeOffset? approvedAt,
        Guid? rejectedBy,
        DateTimeOffset? rejectedAt,
        string? rejectionReason,
        int? finalCapacity) : base(id)
    {
        TeamId = teamId;
        RequestedBy = requestedBy;
        Reason = reason;
        RequestedCapacity = requestedCapacity;
        Status = status;
        ApprovedBy = approvedBy;
        ApprovedAt = approvedAt;
        RejectedBy = rejectedBy;
        RejectedAt = rejectedAt;
        RejectionReason = rejectionReason;
        FinalCapacity = finalCapacity;
    }

    /// <summary>
    /// Factory method to create a new TeamIncreaseRequest
    /// </summary>
    public static TeamIncreaseRequest Create(Guid teamId, Guid requestedBy, string reason, int requestedCapacity)
    {
        var request = new TeamIncreaseRequest(teamId, requestedBy, reason, requestedCapacity);
        request.AddDomainEvent(new TeamIncreaseRequestCreatedEvent(
            request.Id,
            teamId,
            requestedBy,
            requestedCapacity,
            DateTimeOffset.UtcNow));
        return request;
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static TeamIncreaseRequest Reconstruct(
        Guid id,
        Guid teamId,
        Guid requestedBy,
        string reason,
        int requestedCapacity,
        RequestStatus status,
        Guid? approvedBy,
        DateTimeOffset? approvedAt,
        Guid? rejectedBy,
        DateTimeOffset? rejectedAt,
        string? rejectionReason,
        int? finalCapacity)
    {
        return new TeamIncreaseRequest(
            id,
            teamId,
            requestedBy,
            reason,
            requestedCapacity,
            status,
            approvedBy,
            approvedAt,
            rejectedBy,
            rejectedAt,
            rejectionReason,
            finalCapacity);
    }

    /// <summary>
    /// Approve the request
    /// </summary>
    public void Approve(Guid approvedBy, int finalCapacity)
    {
        if (Status != RequestStatus.Pending)
            throw new InvalidOperationException($"Cannot approve a request that is not pending. Current status: {Status.Value}");

        if (approvedBy == Guid.Empty)
            throw new ArgumentException("ApprovedBy cannot be empty", nameof(approvedBy));

        if (finalCapacity < RequestedCapacity)
            throw new ArgumentException($"FinalCapacity ({finalCapacity}) cannot be less than RequestedCapacity ({RequestedCapacity})", nameof(finalCapacity));

        Status = RequestStatus.Approved;
        ApprovedBy = approvedBy;
        ApprovedAt = DateTimeOffset.UtcNow;
        FinalCapacity = finalCapacity;
        MarkAsUpdated();

        AddDomainEvent(new TeamIncreaseRequestApprovedEvent(
            Id,
            TeamId,
            RequestedBy,
            approvedBy,
            finalCapacity,
            DateTimeOffset.UtcNow));
    }

    /// <summary>
    /// Reject the request
    /// </summary>
    public void Reject(Guid rejectedBy, string? rejectionReason = null)
    {
        if (Status != RequestStatus.Pending)
            throw new InvalidOperationException($"Cannot reject a request that is not pending. Current status: {Status.Value}");

        if (rejectedBy == Guid.Empty)
            throw new ArgumentException("RejectedBy cannot be empty", nameof(rejectedBy));

        if (rejectionReason != null && rejectionReason.Length > 500)
            throw new ArgumentException("RejectionReason cannot exceed 500 characters", nameof(rejectionReason));

        Status = RequestStatus.Rejected;
        RejectedBy = rejectedBy;
        RejectedAt = DateTimeOffset.UtcNow;
        RejectionReason = rejectionReason;
        MarkAsUpdated();

        AddDomainEvent(new TeamIncreaseRequestRejectedEvent(
            Id,
            TeamId,
            RequestedBy,
            rejectedBy,
            rejectionReason,
            DateTimeOffset.UtcNow));
    }
}

