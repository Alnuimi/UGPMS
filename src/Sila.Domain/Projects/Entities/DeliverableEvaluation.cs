using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents an evaluation of a deliverable
/// </summary>
public class DeliverableEvaluation : BaseEntity
{
    public Guid DeliverableId { get; private set; }
    public Guid EvaluatedBy { get; private set; } // StaffId
    public EvaluationStatus Status { get; private set; }
    public decimal? Score { get; private set; }
    public string? Comments { get; private set; }
    public DateTimeOffset EvaluationDate { get; private set; }

    // Private constructor for EF Core
    private DeliverableEvaluation()
    {
        Status = EvaluationStatus.Approved;
    }

    // Private constructor - only accessible through factory methods
    private DeliverableEvaluation(Guid deliverableId, Guid evaluatedBy, EvaluationStatus status, decimal? score = null, string? comments = null)
    {
        if (deliverableId == Guid.Empty)
            throw new ArgumentException("Deliverable ID cannot be empty", nameof(deliverableId));

        if (evaluatedBy == Guid.Empty)
            throw new ArgumentException("EvaluatedBy ID cannot be empty", nameof(evaluatedBy));

        if (status == null)
            throw new ArgumentNullException(nameof(status));

        DeliverableId = deliverableId;
        EvaluatedBy = evaluatedBy;
        Status = status;
        Score = score;
        Comments = comments;
        EvaluationDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private DeliverableEvaluation(Guid id, Guid deliverableId, Guid evaluatedBy, EvaluationStatus status, decimal? score, string? comments, DateTimeOffset evaluationDate) : base(id)
    {
        if (deliverableId == Guid.Empty)
            throw new ArgumentException("Deliverable ID cannot be empty", nameof(deliverableId));

        if (evaluatedBy == Guid.Empty)
            throw new ArgumentException("EvaluatedBy ID cannot be empty", nameof(evaluatedBy));

        DeliverableId = deliverableId;
        EvaluatedBy = evaluatedBy;
        Status = status;
        Score = score;
        Comments = comments;
        EvaluationDate = evaluationDate;
    }

    /// <summary>
    /// Factory method to create a new DeliverableEvaluation
    /// </summary>
    public static DeliverableEvaluation Create(Guid deliverableId, Guid evaluatedBy, EvaluationStatus status, decimal? score = null, string? comments = null)
    {
        return new DeliverableEvaluation(deliverableId, evaluatedBy, status, score, comments);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static DeliverableEvaluation Reconstruct(Guid id, Guid deliverableId, Guid evaluatedBy, EvaluationStatus status, decimal? score, string? comments, DateTimeOffset evaluationDate)
    {
        return new DeliverableEvaluation(id, deliverableId, evaluatedBy, status, score, comments, evaluationDate);
    }

    public void UpdateScore(decimal? score)
    {
        Score = score;
        MarkAsUpdated();
    }

    public void UpdateComments(string? comments)
    {
        Comments = comments;
        MarkAsUpdated();
    }
}
