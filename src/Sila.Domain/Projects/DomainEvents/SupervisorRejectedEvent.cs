using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

public class SupervisorRejectedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid SupervisorStaffId { get; }
    public Guid TeamId { get; }
    public string ProjectTitle { get; }
    
    public DateTimeOffset OccurredOn { get; }

    public SupervisorRejectedEvent(
        Guid projectId,
        Guid supervisorStaffId,
        Guid teamId,
        string projectTitle)
    {
        ProjectId = projectId;
        SupervisorStaffId = supervisorStaffId;
        TeamId = teamId;
        ProjectTitle = projectTitle;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}