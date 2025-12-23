using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team leader is assigned
/// </summary>
public class TeamLeaderAssignedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid NewLeaderId { get; }
    public Guid? PreviousLeaderId { get; }
    public DateTime OccurredOn { get; }

    public TeamLeaderAssignedEvent(
        Guid teamId,
        Guid newLeaderId,
        Guid? previousLeaderId,
        DateTime assignedDate)
    {
        TeamId = teamId;
        NewLeaderId = newLeaderId;
        PreviousLeaderId = previousLeaderId;
        OccurredOn = DateTime.UtcNow;
    }
}

