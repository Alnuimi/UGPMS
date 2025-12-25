using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a project is assigned to a team
/// </summary>
public class TeamProjectAssignedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid ProjectId { get; }
    public DateTime OccurredOn { get; }

    public TeamProjectAssignedEvent(
        Guid teamId,
        Guid projectId,
        DateTime occurredOn)
    {
        TeamId = teamId;
        ProjectId = projectId;
        OccurredOn = occurredOn;
    }
}

