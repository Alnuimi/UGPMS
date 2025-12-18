using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a discussion committee is assigned to a project
/// </summary>
public class CommitteeAssignedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid CommitteeId { get; }
    public Guid ChairpersonId { get; }
    public DateTime AssignedDate { get; }
    public DateTime OccurredOn { get; }

    public CommitteeAssignedEvent(
        Guid projectId,
        Guid committeeId,
        Guid chairpersonId,
        DateTime assignedDate)
    {
        ProjectId = projectId;
        CommitteeId = committeeId;
        ChairpersonId = chairpersonId;
        AssignedDate = assignedDate;
        OccurredOn = DateTime.UtcNow;
    }
}

