using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a new deliverable is submitted
/// </summary>
public class DeliverableSubmittedEvent : IDomainEvent
{
    public Guid DeliverableId { get; }
    public Guid ProjectId { get; }
    public string Title { get; }
    public string DeliverableType { get; }
    public DateTimeOffset OccurredOn { get; }

    public DeliverableSubmittedEvent(
        Guid deliverableId,
        Guid projectId,
        string title,
        string deliverableType)
    {
        DeliverableId = deliverableId;
        ProjectId = projectId;
        Title = title;
        DeliverableType = deliverableType;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}
