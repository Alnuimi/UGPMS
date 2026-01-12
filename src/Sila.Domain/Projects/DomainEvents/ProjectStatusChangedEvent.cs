using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a project status changes
/// </summary>
public class ProjectStatusChangedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public string OldStatus { get; }
    public string NewStatus { get; }
    public DateTimeOffset ChangedDate { get; }
    public DateTimeOffset OccurredOn { get; }

    public ProjectStatusChangedEvent(
        Guid projectId,
        string oldStatus,
        string newStatus,
        DateTimeOffset changedDate)
    {
        ProjectId = projectId;
        OldStatus = oldStatus;
        NewStatus = newStatus;
        ChangedDate = changedDate;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

