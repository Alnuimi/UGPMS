using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a project is assigned to a team
/// </summary>
public class TeamProjectAssignedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid ProjectId { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamProjectAssignedEvent(
        Guid teamId,
        Guid projectId,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        ProjectId = projectId;
        OccurredOn = occurredOn;
    }
}

