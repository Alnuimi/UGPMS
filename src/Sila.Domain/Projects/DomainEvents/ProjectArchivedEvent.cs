using Sila.Domain.SharedKernel;
using System;

namespace Sila.Domain.Projects.DomainEvents;

public class ProjectArchivedEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public DateTimeOffset OccurredOn { get; }

    public ProjectArchivedEvent(Guid projectId, DateTimeOffset occurredOn)
    {
        ProjectId = projectId;
        OccurredOn = occurredOn;
    }
}

