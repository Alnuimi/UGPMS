using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a supervisor approves supervision for a project
/// </summary>
public class SupervisorApprovedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid SupervisorStaffId { get; }
    public string ProjectTitle { get; }
    public DateTimeOffset OccurredOn { get; }

    public SupervisorApprovedEvent(
        Guid projectId,
        Guid supervisorStaffId,
        string projectTitle)
    {
        ProjectId = projectId;
        SupervisorStaffId = supervisorStaffId;
        ProjectTitle = projectTitle;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

