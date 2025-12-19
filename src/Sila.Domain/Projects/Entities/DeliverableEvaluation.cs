using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents an evaluation of a deliverable
/// </summary>
public class DeliverableEvaluation : BaseEntity
{
    public Guid DeliverableId { get; private set; }
    public Guid EvaluatedBy { get; private set; } // StaffId
    public decimal? Score { get; private set; }
    public string? Comments { get; private set; }
    public DateTime EvaluationDate { get; private set; }

    // Private constructor for EF Core
    private DeliverableEvaluation() { }

    // Private constructor - only accessible through factory methods
    private DeliverableEvaluation(Guid deliverableId, Guid evaluatedBy, decimal? score = null, string? comments = null)
    {
        if (deliverableId == Guid.Empty)
            throw new ArgumentException("Deliverable ID cannot be empty", nameof(deliverableId));

        if (evaluatedBy == Guid.Empty)
            throw new ArgumentException("EvaluatedBy ID cannot be empty", nameof(evaluatedBy));

        DeliverableId = deliverableId;
        EvaluatedBy = evaluatedBy;
        Score = score;
        Comments = comments;
        EvaluationDate = DateTime.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private DeliverableEvaluation(Guid id, Guid deliverableId, Guid evaluatedBy, decimal? score, string? comments, DateTime evaluationDate) : base(id)
    {
        if (deliverableId == Guid.Empty)
            throw new ArgumentException("Deliverable ID cannot be empty", nameof(deliverableId));

        if (evaluatedBy == Guid.Empty)
            throw new ArgumentException("EvaluatedBy ID cannot be empty", nameof(evaluatedBy));

        DeliverableId = deliverableId;
        EvaluatedBy = evaluatedBy;
        Score = score;
        Comments = comments;
        EvaluationDate = evaluationDate;
    }

    /// <summary>
    /// Factory method to create a new DeliverableEvaluation
    /// </summary>
    public static DeliverableEvaluation Create(Guid deliverableId, Guid evaluatedBy, decimal? score = null, string? comments = null)
    {
        return new DeliverableEvaluation(deliverableId, evaluatedBy, score, comments);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static DeliverableEvaluation Reconstruct(Guid id, Guid deliverableId, Guid evaluatedBy, decimal? score, string? comments, DateTime evaluationDate)
    {
        return new DeliverableEvaluation(id, deliverableId, evaluatedBy, score, comments, evaluationDate);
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

