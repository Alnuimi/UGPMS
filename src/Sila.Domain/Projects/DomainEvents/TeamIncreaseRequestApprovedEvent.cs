using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team increase request is approved
/// </summary>
public class TeamIncreaseRequestApprovedEvent : IDomainEvent
{
    public Guid RequestId { get; }
    public Guid TeamId { get; }
    public Guid RequestedBy { get; }
    public Guid ApprovedBy { get; }
    public int FinalCapacity { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamIncreaseRequestApprovedEvent(
        Guid requestId,
        Guid teamId,
        Guid requestedBy,
        Guid approvedBy,
        int finalCapacity,
        DateTimeOffset occurredOn)
    {
        RequestId = requestId;
        TeamId = teamId;
        RequestedBy = requestedBy;
        ApprovedBy = approvedBy;
        FinalCapacity = finalCapacity;
        OccurredOn = occurredOn;
    }
}

