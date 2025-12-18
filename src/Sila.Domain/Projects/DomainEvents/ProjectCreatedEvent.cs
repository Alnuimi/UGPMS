using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a graduation project is created
/// </summary>
public class ProjectCreatedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public string ProjectTitle { get; }
    public Guid StudentId { get; }
    public DateTime CreatedDate { get; }
    public DateTime OccurredOn { get; }

    public ProjectCreatedEvent(
        Guid projectId,
        string projectTitle,
        Guid studentId,
        DateTime createdDate)
    {
        ProjectId = projectId;
        ProjectTitle = projectTitle;
        StudentId = studentId;
        CreatedDate = createdDate;
        OccurredOn = DateTime.UtcNow;
    }
}

