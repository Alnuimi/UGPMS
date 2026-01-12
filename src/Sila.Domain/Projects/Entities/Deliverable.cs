using System.Collections.Generic;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a deliverable for a project (Aggregate Root)
/// </summary>
public class Deliverable : AggregateRoot
{
    private readonly List<DeliverableEvaluation> _evaluations = new();

    public Guid ProjectId { get; private set; }
    public string Title { get; private set; }
    public string Description { get; private set; }
    public DeliverableType Type { get; private set; }
    public string FileLink { get; private set; }
    public DateTimeOffset SubmittedDate { get; private set; }

    public IReadOnlyCollection<DeliverableEvaluation> Evaluations => _evaluations.AsReadOnly();

    // Private constructor for EF Core
    private Deliverable()
    {
        Title = string.Empty;
        Description = string.Empty;
        FileLink = string.Empty;
        Type = ValueObjects.DeliverableType.Other;
    }

    // Private constructor - only accessible through factory methods
    private Deliverable(Guid projectId, string title, string description, DeliverableType type, string fileLink)
    {
        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        if (type == null)
            throw new ArgumentNullException(nameof(type));

        if (string.IsNullOrWhiteSpace(fileLink))
            throw new ArgumentException("File link cannot be null or empty", nameof(fileLink));

        ProjectId = projectId;
        Title = title;
        Description = description;
        Type = type;
        FileLink = fileLink;
        SubmittedDate = DateTimeOffset.UtcNow;

        // Raise domain event for new submission
        AddDomainEvent(new DeliverableSubmittedEvent(
            Id,
            projectId,
            title,
            type.Value));
    }

    // Private constructor for EF Core reconstruction
    private Deliverable(Guid id, Guid projectId, string title, string description, DeliverableType type, string fileLink, DateTimeOffset submittedDate) : base(id)
    {
        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        if (type == null)
            throw new ArgumentNullException(nameof(type));

        if (string.IsNullOrWhiteSpace(fileLink))
            throw new ArgumentException("File link cannot be null or empty", nameof(fileLink));

        ProjectId = projectId;
        Title = title;
        Description = description;
        Type = type;
        FileLink = fileLink;
        SubmittedDate = submittedDate;
    }

    /// <summary>
    /// Factory method to create a new Deliverable
    /// </summary>
    public static Deliverable Create(Guid projectId, string title, string description, DeliverableType type, string fileLink)
    {
        return new Deliverable(projectId, title, description, type, fileLink);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Deliverable Reconstruct(Guid id, Guid projectId, string title, string description, DeliverableType type, string fileLink, DateTime submittedDate)
    {
        return new Deliverable(id, projectId, title, description, type, fileLink, submittedDate);
    }

    public void UpdateTitle(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        Title = title;
        MarkAsUpdated();
    }

    public void UpdateDescription(string description)
    {
        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        Description = description;
        MarkAsUpdated();
    }

    public void UpdateFileLink(string fileLink)
    {
        if (string.IsNullOrWhiteSpace(fileLink))
            throw new ArgumentException("File link cannot be null or empty", nameof(fileLink));

        FileLink = fileLink;
        MarkAsUpdated();
    }

    /// <summary>
    /// Evaluate the deliverable with approval
    /// </summary>
    public DeliverableEvaluation Evaluate(Guid evaluatedByStaffId, decimal score, string? comments)
    {
        var evaluation = DeliverableEvaluation.Create(
            Id,
            evaluatedByStaffId,
            EvaluationStatus.Approved,
            score,
            comments);

        _evaluations.Add(evaluation);
        MarkAsUpdated();

        // Raise domain event
        AddDomainEvent(new DeliverableEvaluatedEvent(
            Id,
            ProjectId,
            Title,
            evaluatedByStaffId,
            score,
            comments,
            EvaluationStatus.Approved.Value));

        return evaluation;
    }

    /// <summary>
    /// Reject the deliverable
    /// </summary>
    public DeliverableEvaluation Reject(Guid evaluatedByStaffId, string comments)
    {
        if (string.IsNullOrWhiteSpace(comments))
            throw new ArgumentException("Comments are required when rejecting a deliverable", nameof(comments));

        var evaluation = DeliverableEvaluation.Create(
            Id,
            evaluatedByStaffId,
            EvaluationStatus.Rejected,
            null,
            comments);

        _evaluations.Add(evaluation);
        MarkAsUpdated();

        // Raise domain event
        AddDomainEvent(new DeliverableEvaluatedEvent(
            Id,
            ProjectId,
            Title,
            evaluatedByStaffId,
            null,
            comments,
            EvaluationStatus.Rejected.Value));

        return evaluation;
    }

    /// <summary>
    /// Request revision for the deliverable
    /// </summary>
    public DeliverableEvaluation RequestRevision(Guid evaluatedByStaffId, string comments)
    {
        if (string.IsNullOrWhiteSpace(comments))
            throw new ArgumentException("Comments are required when requesting revision", nameof(comments));

        var evaluation = DeliverableEvaluation.Create(
            Id,
            evaluatedByStaffId,
            EvaluationStatus.RevisionRequested,
            null,
            comments);

        _evaluations.Add(evaluation);
        MarkAsUpdated();

        // Raise domain event
        AddDomainEvent(new DeliverableEvaluatedEvent(
            Id,
            ProjectId,
            Title,
            evaluatedByStaffId,
            null,
            comments,
            EvaluationStatus.RevisionRequested.Value));

        return evaluation;
    }

    // Legacy method for backward compatibility
    public void AddEvaluation(DeliverableEvaluation evaluation)
    {
        if (evaluation == null)
            throw new ArgumentNullException(nameof(evaluation));

        if (evaluation.DeliverableId != Id)
            throw new InvalidOperationException("Evaluation does not belong to this deliverable");

        if (_evaluations.Any(e => e.Id == evaluation.Id))
            throw new InvalidOperationException("Evaluation already exists");

        _evaluations.Add(evaluation);
        MarkAsUpdated();
    }
}
