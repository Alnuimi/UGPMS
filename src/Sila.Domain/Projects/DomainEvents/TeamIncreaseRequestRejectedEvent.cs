using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team increase request is rejected
/// </summary>
public class TeamIncreaseRequestRejectedEvent : IDomainEvent
{
    public Guid RequestId { get; }
    public Guid TeamId { get; }
    public Guid RequestedBy { get; }
    public Guid RejectedBy { get; }
    public string? RejectionReason { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamIncreaseRequestRejectedEvent(
        Guid requestId,
        Guid teamId,
        Guid requestedBy,
        Guid rejectedBy,
        string? rejectionReason,
        DateTimeOffset occurredOn)
    {
        RequestId = requestId;
        TeamId = teamId;
        RequestedBy = requestedBy;
        RejectedBy = rejectedBy;
        RejectionReason = rejectionReason;
        OccurredOn = occurredOn;
    }
}

