using System.Collections.Generic;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a graduation project
/// Aggregate Root
/// </summary>
public class GraduationProject : AggregateRoot
{
    private readonly List<Supervisor> _supervisors = new();
    private readonly List<DiscussionCommittee> _discussionCommittees = new();

    public ProjectTitle Title { get; private set; }
    public string Description { get; private set; }
    public ProjectStatus Status { get; private set; }
    public Guid? StudentId { get; private set; } // Deprecated - use TeamId instead
    public Guid? TeamId { get; private set; }
    public Guid? ProjectProposalId { get; private set; }
    public DateTime CreatedDate { get; private set; }
    public DateTime? SubmissionDate { get; private set; }
    public DateTime? StartedDate { get; private set; }

    public IReadOnlyCollection<Supervisor> Supervisors => _supervisors.AsReadOnly();
    public IReadOnlyCollection<DiscussionCommittee> DiscussionCommittees => _discussionCommittees.AsReadOnly();

    // Private constructor for EF Core
    private GraduationProject()
    {
        Title = ValueObjects.ProjectTitle.Create("Dummy");
        Description = string.Empty;
        Status = ValueObjects.ProjectStatus.Draft;
    }

    // Private constructor - only accessible through factory methods
    private GraduationProject(ProjectTitle title, string description, Guid? teamId = null, Guid? studentId = null)
    {
        if (title == null)
            throw new ArgumentNullException(nameof(title));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        if (!teamId.HasValue && !studentId.HasValue)
            throw new ArgumentException("Either TeamId or StudentId must be provided");

        if (teamId.HasValue && teamId.Value == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (studentId.HasValue && studentId.Value == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        Title = title;
        Description = description;
        Status = ProjectStatus.Draft;
        TeamId = teamId;
        StudentId = studentId;
        CreatedDate = DateTime.UtcNow;

        var eventStudentId = teamId.HasValue ? Guid.Empty : (studentId ?? Guid.Empty);
        AddDomainEvent(new ProjectCreatedEvent(Id, Title.Value, eventStudentId, CreatedDate));
    }

    // Private constructor for EF Core reconstruction
    private GraduationProject(Guid id, ProjectTitle title, string description, ProjectStatus status, Guid? teamId, Guid? studentId, DateTime createdDate, Guid? projectProposalId = null, DateTime? startedDate = null) : base(id)
    {
        if (title == null)
            throw new ArgumentNullException(nameof(title));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description cannot be null or empty", nameof(description));

        if (status == null)
            throw new ArgumentNullException(nameof(status));

        if (!teamId.HasValue && !studentId.HasValue)
            throw new ArgumentException("Either TeamId or StudentId must be provided");

        Title = title;
        Description = description;
        Status = status;
        TeamId = teamId;
        StudentId = studentId;
        ProjectProposalId = projectProposalId;
        CreatedDate = createdDate;
        StartedDate = startedDate;
    }

    /// <summary>
    /// Factory method to create a new GraduationProject for a Team
    /// </summary>
    public static GraduationProject CreateForTeam(ProjectTitle title, string description, Guid teamId)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        return new GraduationProject(title, description, teamId: teamId);
    }

    /// <summary>
    /// Factory method to create a new GraduationProject for a Student (deprecated)
    /// </summary>
    [Obsolete("Use CreateForTeam instead. This method is kept for backward compatibility.")]
    public static GraduationProject CreateForStudent(ProjectTitle title, string description, Guid studentId)
    {
        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        return new GraduationProject(title, description, studentId: studentId);
    }

    /// <summary>
    /// Factory method to create a GraduationProject from a Proposal
    /// </summary>
    public static GraduationProject CreateFromProposal(ProjectTitle title, string description, Guid proposalId, Guid teamId)
    {
        if (proposalId == Guid.Empty)
            throw new ArgumentException("Proposal ID cannot be empty", nameof(proposalId));

        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        var project = new GraduationProject(title, description, teamId: teamId);
        project.ProjectProposalId = proposalId;
        return project;
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static GraduationProject Reconstruct(
        Guid id,
        ProjectTitle title,
        string description,
        ProjectStatus status,
        Guid? teamId,
        Guid? studentId,
        DateTime createdDate,
        Guid? projectProposalId = null,
        DateTime? startedDate = null)
    {
        return new GraduationProject(id, title, description, status, teamId, studentId, createdDate, projectProposalId, startedDate);
    }

    public void AssignTeam(Guid teamId)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (TeamId.HasValue)
            throw new InvalidOperationException("Project is already assigned to a team");

        TeamId = teamId;
        MarkAsUpdated();
    }

    public void AssignProposal(Guid proposalId)
    {
        if (proposalId == Guid.Empty)
            throw new ArgumentException("Proposal ID cannot be empty", nameof(proposalId));

        ProjectProposalId = proposalId;
        MarkAsUpdated();
    }

    public void UpdateTitle(ProjectTitle title)
    {
        if (title == null)
            throw new ArgumentNullException(nameof(title));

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

    public void ChangeStatus(ProjectStatus newStatus)
    {
        if (newStatus == null)
            throw new ArgumentNullException(nameof(newStatus));

        if (!Status.CanTransitionTo(newStatus))
            throw new InvalidOperationException($"Cannot transition from {Status.Value} to {newStatus.Value}");

        var oldStatus = Status;
        Status = newStatus;

        if (newStatus == ProjectStatus.Submitted && SubmissionDate == null)
        {
            SubmissionDate = DateTime.UtcNow;
        }

        MarkAsUpdated();
        AddDomainEvent(new ProjectStatusChangedEvent(Id, oldStatus.Value, newStatus.Value, DateTime.UtcNow));
    }

    public void AddSupervisor(Supervisor supervisor)
    {
        if (supervisor == null)
            throw new ArgumentNullException(nameof(supervisor));

        if (_supervisors.Any(s => s.Id == supervisor.Id))
            throw new InvalidOperationException("Supervisor already assigned to this project");

        _supervisors.Add(supervisor);
    }

    public void RemoveSupervisor(Supervisor supervisor)
    {
        if (supervisor == null)
            throw new ArgumentNullException(nameof(supervisor));

        if (!_supervisors.Remove(supervisor))
            throw new InvalidOperationException("Supervisor not found in this project");
    }

    public void AssignDiscussionCommittee(DiscussionCommittee committee)
    {
        if (committee == null)
            throw new ArgumentNullException(nameof(committee));

        if (_discussionCommittees.Any(c => c.Id == committee.Id))
            throw new InvalidOperationException("Discussion committee already assigned to this project");

        _discussionCommittees.Add(committee);
        AddDomainEvent(new CommitteeAssignedEvent(Id, committee.Id, committee.ChairpersonId, DateTime.UtcNow));
    }

    public void RemoveDiscussionCommittee(DiscussionCommittee committee)
    {
        if (committee == null)
            throw new ArgumentNullException(nameof(committee));

        if (!_discussionCommittees.Remove(committee))
            throw new InvalidOperationException("Discussion committee not found in this project");
    }

    /// <summary>
    /// Propose a supervisor for the project (creates a pending supervisor)
    /// </summary>
    public void ProposeSupervisor(Guid staffId)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        if (Status != ProjectStatus.Draft && Status != ProjectStatus.Submitted)
            throw new InvalidOperationException($"Cannot propose supervisor for project with status {Status.Value}");

        // Check if supervisor already exists
        if (_supervisors.Any(s => s.StaffId == staffId))
            throw new InvalidOperationException("Supervisor already proposed or assigned to this project");

        // Create a pending supervisor
        var supervisor = Supervisor.Create(staffId, Id, SupervisorRole.Primary);
        _supervisors.Add(supervisor);
        MarkAsUpdated();
    }

    /// <summary>
    /// Approve proposed supervisor
    /// </summary>
    public void ApproveSupervisor(Guid staffId)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        var supervisor = _supervisors.FirstOrDefault(s => s.StaffId == staffId);
        if (supervisor == null)
            throw new InvalidOperationException("Supervisor not found in this project");
        
        // Raise domain event for supervisor approval
        AddDomainEvent(new SupervisorApprovedEvent(Id, staffId, Title.Value));
        
        MarkAsUpdated();
    }

    /// <summary>
    /// Reject proposed supervisor
    /// </summary>
    public void RejectSupervisor(Guid staffId)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        var supervisor = _supervisors.FirstOrDefault(s => s.StaffId == staffId);
        if (supervisor == null)
            throw new InvalidOperationException("Supervisor not found in this project");

        _supervisors.Remove(supervisor);
        MarkAsUpdated();
    }

    /// <summary>
    /// Start the project (after final approval)
    /// </summary>
    public void Start()
    {
        if (Status != ProjectStatus.Approved)
            throw new InvalidOperationException($"Cannot start project with status {Status.Value}. Project must be approved first.");

        if (!_supervisors.Any())
            throw new InvalidOperationException("Cannot start project without an approved supervisor");

        var startedDate = DateTime.UtcNow;
        Status = ProjectStatus.InProgress;
        StartedDate = startedDate;
        
        // Get first supervisor (primary supervisor)
        var primarySupervisor = _supervisors.FirstOrDefault();
        var supervisorStaffId = primarySupervisor?.StaffId;

        // Raise domain event
        AddDomainEvent(new ProjectStartedEvent(
            Id,
            Title.Value,
            TeamId,
            supervisorStaffId,
            startedDate,
            DateTime.UtcNow));

        MarkAsUpdated();
    }

    /// <summary>
    /// Schedule discussion date (updates existing committee or creates new one)
    /// </summary>
    public void ScheduleDiscussion(DateTime discussionDate, Guid chairpersonId, IEnumerable<Guid> memberIds)
    {
        if (discussionDate < DateTime.UtcNow)
            throw new ArgumentException("Discussion date cannot be in the past", nameof(discussionDate));

        if (Status != ProjectStatus.InProgress && Status != ProjectStatus.Defended)
            throw new InvalidOperationException($"Cannot schedule discussion for project with status {Status.Value}");

        // Update existing committee or create new one
        var committee = _discussionCommittees.FirstOrDefault();
        if (committee != null)
        {
            committee.UpdateScheduledDate(discussionDate);
            if (committee.ChairpersonId != chairpersonId)
            {
                committee.ChangeChairperson(chairpersonId);
            }
        }
        else
        {
            committee = DiscussionCommittee.Create(Id, chairpersonId, memberIds, discussionDate);
            AssignDiscussionCommittee(committee);
        }

        if (Status == ProjectStatus.InProgress)
        {
            Status = ProjectStatus.Defended;
        }

        MarkAsUpdated();
    }
}

