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
    public DateTime CreatedDate { get; private set; }

    private ProjectProposal()
    {
        Title = string.Empty;
        Description = string.Empty;
        ProposalType = ValueObjects.ProposalType.General;
        Status = ValueObjects.ProposalStatus.Active;
    } // For EF Core

    public ProjectProposal(string title, string description, ProposalType proposalType, Guid? proposedBy = null, Guid? proposedByStaff = null)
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
        CreatedDate = DateTime.UtcNow;
    }

    public ProjectProposal(Guid id, string title, string description, ProposalType proposalType, ProposalStatus status, Guid? proposedBy = null, Guid? proposedByStaff = null, Guid? assignedTeamId = null, DateTime? createdDate = null) : base(id)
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
        CreatedDate = createdDate ?? DateTime.UtcNow;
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
}

