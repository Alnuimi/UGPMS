using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a deliverable is evaluated (approved with score)
/// </summary>
public class DeliverableEvaluatedEvent : IDomainEvent
{
    public Guid DeliverableId { get; }
    public Guid ProjectId { get; }
    public string Title { get; }
    public Guid EvaluatedByStaffId { get; }
    public decimal? Score { get; }
    public string? Comments { get; }
    public string EvaluationStatus { get; }
    public DateTimeOffset OccurredOn { get; }

    public DeliverableEvaluatedEvent(
        Guid deliverableId,
        Guid projectId,
        string title,
        Guid evaluatedByStaffId,
        decimal? score,
        string? comments,
        string evaluationStatus)
    {
        DeliverableId = deliverableId;
        ProjectId = projectId;
        Title = title;
        EvaluatedByStaffId = evaluatedByStaffId;
        Score = score;
        Comments = comments;
        EvaluationStatus = evaluationStatus;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

