using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a graduation project is started
/// </summary>
public class ProjectStartedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public string ProjectTitle { get; }
    public Guid TeamId { get; }
    public Guid SupervisorStaffId { get; }
    public DateTimeOffset StartedDate { get; }
    public DateTimeOffset OccurredOn { get; }

    public ProjectStartedEvent(
        Guid projectId,
        string projectTitle,
        Guid teamId,
        Guid supervisorStaffId,
        DateTimeOffset startedDate,
        DateTimeOffset occurredOn)
    {
        ProjectId = projectId;
        ProjectTitle = projectTitle;
        TeamId = teamId;
        SupervisorStaffId = supervisorStaffId;
        StartedDate = startedDate;
        OccurredOn = occurredOn;
    }
}
