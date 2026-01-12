using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a project proposal
/// Aggregate Root
/// </summary>
public class ProjectProposal : AggregateRoot
{
    public string Title { get; private set; }
    public string Description { get; private set; }
    public Guid? ProposedBy { get; private set; } // StudentId (if TeamSpecific)
    public Guid? ProposedByStaff { get; private set; } // StaffId (if General)
    public ProposalType ProposalType { get; private set; }
    public ProposalStatus Status { get; private set; }
    public Guid? AssignedTeamId { get; private set; }
    public DateTimeOffset CreatedDate { get; private set; }

    // Private constructor for EF Core
    private ProjectProposal()
    {
        Title = string.Empty;
        Description = string.Empty;
        ProposalType = ValueObjects.ProposalType.General;
        Status = ValueObjects.ProposalStatus.Active;
    }

    // Private constructor - only accessible through factory methods
    private ProjectProposal(string title, string description, ProposalType proposalType, Guid? proposedBy = null, Guid? proposedByStaff = null)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        if (proposalType == null)
            throw new ArgumentNullException(nameof(proposalType));

        if (proposalType == ProposalType.General && !proposedByStaff.HasValue)
            throw new ArgumentException("General proposals must have a staff proposer", nameof(proposedByStaff));

        if (proposalType == ProposalType.TeamSpecific && !proposedBy.HasValue)
            throw new ArgumentException("Team-specific proposals must have a student proposer", nameof(proposedBy));

        Title = title;
        Description = description;
        ProposalType = proposalType;
        ProposedBy = proposedBy;
        ProposedByStaff = proposedByStaff;
        Status = ProposalStatus.Active;
        CreatedDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private ProjectProposal(Guid id, string title, string description, ProposalType proposalType, ProposalStatus status, Guid? proposedBy = null, Guid? proposedByStaff = null, Guid? assignedTeamId = null, DateTimeOffset? createdDate = null) : base(id)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        Title = title;
        Description = description;
        ProposalType = proposalType;
        Status = status;
        ProposedBy = proposedBy;
        ProposedByStaff = proposedByStaff;
        AssignedTeamId = assignedTeamId;
        CreatedDate = createdDate ?? DateTimeOffset.UtcNow;
    }

    /// <summary>
    /// Factory method to create a General Proposal (by Staff)
    /// </summary>
    public static ProjectProposal CreateGeneral(string title, string description, Guid staffId)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        return new ProjectProposal(title, description, ProposalType.General, proposedByStaff: staffId);
    }

    /// <summary>
    /// Factory method to create a Team-Specific Proposal (by Student)
    /// </summary>
    public static ProjectProposal CreateTeamSpecific(string title, string description, Guid studentId)
    {
        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        return new ProjectProposal(title, description, ProposalType.TeamSpecific, proposedBy: studentId);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static ProjectProposal Reconstruct(Guid id, string title, string description, ProposalType proposalType, ProposalStatus status, Guid? proposedBy = null, Guid? proposedByStaff = null, Guid? assignedTeamId = null, DateTimeOffset? createdDate = null)
    {
        return new ProjectProposal(id, title, description, proposalType, status, proposedBy, proposedByStaff, assignedTeamId, createdDate);
    }

    public void UpdateTitle(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Title cannot be null or empty", nameof(title));

        if (Status == ProposalStatus.Assigned)
            throw new InvalidOperationException("Cannot update an assigned proposal");

        Title = title;
        MarkAsUpdated();
    }

    public void UpdateDescription(string description)
    {
        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        if (Status == ProposalStatus.Assigned)
            throw new InvalidOperationException("Cannot update an assigned proposal");

        Description = description;
        MarkAsUpdated();
    }

    public void AssignToTeam(Guid teamId)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (Status == ProposalStatus.Assigned)
            throw new InvalidOperationException("Proposal is already assigned to a team");

        if (Status == ProposalStatus.Archived)
            throw new InvalidOperationException("Cannot assign an archived proposal");

        AssignedTeamId = teamId;
        Status = ProposalStatus.Assigned;
        MarkAsUpdated();
    }

    public void Archive()
    {
        if (Status == ProposalStatus.Assigned)
            throw new InvalidOperationException("Cannot archive an assigned proposal");

        Status = ProposalStatus.Archived;
        MarkAsUpdated();
    }

    public void Activate()
    {
        if (Status == ProposalStatus.Assigned)
            throw new InvalidOperationException("Cannot activate an assigned proposal");

        Status = ProposalStatus.Active;
        MarkAsUpdated();
    }

    /// <summary>
    /// Select proposal by a team (changes status to Selected)
    /// </summary>
    public void Select(Guid teamId)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (Status != ProposalStatus.Active)
            throw new InvalidOperationException($"Cannot select proposal with status {Status.Value}");

        AssignedTeamId = teamId;
        Status = ProposalStatus.Selected;
        MarkAsUpdated();
    }

    /// <summary>
    /// Submit proposal to department head for review
    /// </summary>
    public void SubmitToDepartmentHead()
    {
        if (Status != ProposalStatus.Selected)
            throw new InvalidOperationException($"Cannot submit proposal with status {Status.Value}. Proposal must be selected first.");

        Status = ProposalStatus.Submitted;
        MarkAsUpdated();
    }

    /// <summary>
    /// Approve proposal by department head (intermediate approval - pending supervisor approval)
    /// </summary>
    public void ApproveByDepartmentHead()
    {
        if (Status != ProposalStatus.Submitted && Status != ProposalStatus.UnderReview)
            throw new InvalidOperationException($"Cannot approve proposal with status {Status.Value}");

        Status = ProposalStatus.DepartmentHeadApproved;
        MarkAsUpdated();
    }

    /// <summary>
    /// Final approve proposal (only after supervisor approval)
    /// This method should be called automatically after supervisor approves
    /// </summary>
    public void FinalApprove()
    {
        if (Status != ProposalStatus.DepartmentHeadApproved)
            throw new InvalidOperationException($"Cannot final approve proposal with status {Status.Value}. Department head must approve first and supervisor must approve.");

        Status = ProposalStatus.Approved;
        MarkAsUpdated();
    }

    /// <summary>
    /// Rollback proposal status from Approved to DepartmentHeadApproved
    /// Used when supervisor rejects after proposal was already approved
    /// </summary>
    public void RollbackToDepartmentHeadApproved()
    {
        if (Status != ProposalStatus.Approved)
            throw new InvalidOperationException($"Cannot rollback proposal with status {Status.Value}. Only approved proposals can be rolled back.");

        Status = ProposalStatus.DepartmentHeadApproved;
        MarkAsUpdated();
    }

    /// <summary>
    /// Approve proposal by department head (deprecated - use ApproveByDepartmentHead instead)
    /// Kept for backward compatibility
    /// </summary>
    [Obsolete("Use ApproveByDepartmentHead instead. This method is kept for backward compatibility.")]
    public void Approve()
    {
        ApproveByDepartmentHead();
    }

    /// <summary>
    /// Reject proposal by department head
    /// </summary>
    public void Reject()
    {
        if (Status != ProposalStatus.Submitted && Status != ProposalStatus.UnderReview)
            throw new InvalidOperationException($"Cannot reject proposal with status {Status.Value}");

        Status = ProposalStatus.Rejected;
        MarkAsUpdated();
    }

    /// <summary>
    /// Set proposal status to UnderReview
    /// </summary>
    public void SetUnderReview()
    {
        if (Status != ProposalStatus.Submitted)
            throw new InvalidOperationException($"Cannot set proposal to UnderReview with status {Status.Value}");

        Status = ProposalStatus.UnderReview;
        MarkAsUpdated();
    }
}

