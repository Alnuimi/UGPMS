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
    public DateTimeOffset CreatedDate { get; }
    public DateTimeOffset OccurredOn { get; }

    public ProjectCreatedEvent(
        Guid projectId,
        string projectTitle,
        Guid studentId,
        DateTimeOffset createdDate)
    {
        ProjectId = projectId;
        ProjectTitle = projectTitle;
        StudentId = studentId;
        CreatedDate = createdDate;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

