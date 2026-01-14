using Sila.Domain.SharedKernel;
using System;

namespace Sila.Domain.Projects.DomainEvents;

public class ProjectArchivedForDepartmentEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public string PreviousStatus { get; }
    public DateTimeOffset OccurredOn { get; }
    
    public ProjectArchivedForDepartmentEvent(Guid projectId, string previousStatus, DateTimeOffset occurredOn)
    {
        ProjectId = projectId;
        PreviousStatus = previousStatus;
        OccurredOn = occurredOn;
    }
}

