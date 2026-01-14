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
    public DateTimeOffset CreatedDate { get; private set; }
    public DateTimeOffset? SubmissionDate { get; private set; }
    public DateTimeOffset? StartedDate { get; private set; }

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
        CreatedDate = DateTimeOffset.UtcNow;

        var eventStudentId = teamId.HasValue ? Guid.Empty : (studentId ?? Guid.Empty);
        AddDomainEvent(new ProjectCreatedEvent(Id, Title.Value, eventStudentId, CreatedDate));
    }

    // Private constructor for EF Core reconstruction
    private GraduationProject(
        Guid id,
         ProjectTitle title, 
         string description, 
         ProjectStatus status, 
         Guid? teamId, 
         Guid? studentId, 
         DateTimeOffset createdDate, 
         Guid? projectProposalId = null, 
         DateTimeOffset? startedDate = null) : base(id)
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
        DateTimeOffset createdDate,
        Guid? projectProposalId = null,
        DateTimeOffset? startedDate = null)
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
            SubmissionDate = DateTimeOffset.UtcNow;
        }

        MarkAsUpdated();
        AddDomainEvent(new ProjectStatusChangedEvent(Id, oldStatus.Value, newStatus.Value, DateTimeOffset.UtcNow));
    }

    public void Archive()
    {
        if (Status != ProjectStatus.Completed)
            throw new InvalidOperationException($"Cannot archive project with status {Status.Value}. Only completed projects can be archived.");
        
        var oldStatus = Status;
        Status = ProjectStatus.Archived;
        MarkAsUpdated();
        AddDomainEvent(new ProjectArchivedEvent(Id, DateTimeOffset.UtcNow));
    }

    /// <summary>
    /// Archive project for department management (can archive from any status)
    /// This is separate from the lifecycle Archive() method which requires Completed status
    /// </summary>
    public void ArchiveForDepartment()
    {
        if (Status == ProjectStatus.Archived)
            throw new InvalidOperationException("Project is already archived.");
        
        var oldStatus = Status;
        Status = ProjectStatus.Archived;
        MarkAsUpdated();
        AddDomainEvent(new ProjectArchivedForDepartmentEvent(Id, oldStatus.Value, DateTimeOffset.UtcNow));
    }

    public void AddSupervisor(Supervisor supervisor)
    {
        if (supervisor == null)
            throw new ArgumentNullException(nameof(supervisor));
        
        if (Status == ProjectStatus.Archived)
            throw new InvalidOperationException("Cannot modify archived project.");
        
        if (_supervisors.Any(s => s.Id == supervisor.Id))
            throw new InvalidOperationException("Supervisor already assigned to this project");
        
        if (Status != ProjectStatus.Submitted || Status != ProjectStatus.Draft)
        {
            AddDomainEvent(new SupervisorProposedEvent(Id,supervisor.StaffId,
                TeamId.Value, Title.Value));
        }
        // AddDomainEvent(new SupervisorProposedEvent(Id,supervisor.StaffId,
        //     TeamId.Value, Title.Value));
        
         _supervisors.Add(supervisor);
        MarkAsUpdated();
        
    }

    public void RemoveSupervisor(Supervisor supervisor)
    {
        if (supervisor == null)
            throw new ArgumentNullException(nameof(supervisor));

        if (Status == ProjectStatus.Archived)
            throw new InvalidOperationException("Cannot modify archived project.");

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
        AddDomainEvent(new CommitteeAssignedEvent(Id, committee.Id, committee.ChairpersonId, DateTimeOffset.UtcNow));
        
        // DO NOT call MarkAsUpdated() here
        // Adding a child entity to a collection should NOT update the parent entity
        // EF Core will automatically track the new committee addition without updating the project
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
        
        if (!TeamId.HasValue)
            throw new InvalidOperationException("Team not found in this project");
        _supervisors.Remove(supervisor);
        AddDomainEvent(new SupervisorRejectedEvent(Id,staffId,TeamId.Value,Title.Value));
        //AddDomainEvent(new ProjectStatusChangedEvent(Id, ProjectStatus, newStatus.Value, DateTime.UtcNow));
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
        
        if(!TeamId.HasValue)
            throw new InvalidOperationException("Cannot start project without team");
        
        var startedDate = DateTimeOffset.UtcNow;
        Status = ProjectStatus.InProgress;
        StartedDate = startedDate;
        
        // Get first supervisor (primary supervisor)
        var primarySupervisor = _supervisors.FirstOrDefault();
        if(primarySupervisor?.StaffId == Guid.Empty)
            throw new InvalidOperationException($"Cannot start project without supervisor.");
       
        var supervisorStaffId = primarySupervisor.StaffId;

        // Raise domain event
        AddDomainEvent(new ProjectStartedEvent(
            Id,
            Title.Value,
            TeamId.Value,
            supervisorStaffId,
            startedDate,
            DateTime.UtcNow));

        MarkAsUpdated();
    }

    /// <summary>
    /// Schedule discussion date (updates existing committee or creates new one)
    /// Legacy method - kept for backward compatibility
    /// </summary>
    [Obsolete("Use ProposeDiscussion instead. This method is kept for backward compatibility.")]
    public void ScheduleDiscussion(DateTimeOffset discussionDate, Guid chairpersonId, IEnumerable<Guid> memberIds)
    {
        if (discussionDate < DateTimeOffset.UtcNow)
            throw new ArgumentException("Discussion date cannot be in the past", nameof(discussionDate));

        if (Status != ProjectStatus.InProgress && Status != ProjectStatus.ScheduledForDiscussion && Status != ProjectStatus.Defended)
            throw new InvalidOperationException($"Cannot schedule discussion for project with status {Status.Value}");

        // Update existing committee or create new one
        var committee = _discussionCommittees.FirstOrDefault();
        if (committee != null)
        {
            committee.UpdateScheduledDate(discussionDate, Guid.Empty);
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

        if (Status == ProjectStatus.InProgress || Status == ProjectStatus.ScheduledForDiscussion)
        {
            Status = ProjectStatus.Defended;
        }

        MarkAsUpdated();
    }

    /// <summary>
    /// Propose a discussion (creates new committee with Proposed status)
    /// </summary>
    public void ProposeDiscussion(
        DateTimeOffset discussionDate,
        Guid chairpersonId,
        IEnumerable<Guid> memberIds,
        Guid? roomId = null,
        Guid? proposedBy = null)
    {
        if (discussionDate < DateTimeOffset.UtcNow)
            throw new ArgumentException("Discussion date cannot be in the past", nameof(discussionDate));

        if (Status != ProjectStatus.InProgress && Status != ProjectStatus.Defended)
            throw new InvalidOperationException($"Cannot propose discussion for project with status {Status.Value}");

        // Check if there's already a pending or approved discussion
        var existingCommittee = _discussionCommittees
            .FirstOrDefault(c => c.Status.Value != "Cancelled");
        
        if (existingCommittee != null)
            throw new InvalidOperationException("A discussion committee already exists for this project. Use ChangeDiscussion instead.");

        var committee = DiscussionCommittee.Create(Id, chairpersonId, memberIds, discussionDate, roomId, proposedBy);
        committee.MarkAsPendingReview(); // Auto-transition to pending review
        
        AssignDiscussionCommittee(committee);

        // Raise domain events
        AddDomainEvent(new DomainEvents.DiscussionProposedEvent(
            Id,
            committee.Id,
            discussionDate,
            chairpersonId,
            memberIds.ToList(),
            roomId,
            proposedBy ?? Guid.Empty));

        AddDomainEvent(new DomainEvents.DiscussionPendingReviewEvent(Id, committee.Id));

        // DO NOT call MarkAsUpdated() here
        // Adding a child entity (DiscussionCommittee) should NOT update the parent entity
        // EF Core will automatically track the new committee addition without updating the project
    }

    /// <summary>
    /// Raise domain events for discussion proposal without modifying the collection
    /// This is used when adding the committee directly to DbContext to avoid UPDATE on parent entity
    /// </summary>
    public void RaiseDiscussionProposedEvents(
        Guid committeeId,
        DateTimeOffset discussionDate,
        Guid chairpersonId,
        List<Guid> memberIds,
        Guid? roomId,
        Guid proposedBy)
    {
        AddDomainEvent(new DomainEvents.DiscussionProposedEvent(
            Id,
            committeeId,
            discussionDate,
            chairpersonId,
            memberIds,
            roomId,
            proposedBy));

        AddDomainEvent(new DomainEvents.DiscussionPendingReviewEvent(Id, committeeId));
    }

    /// <summary>
    /// Approve a proposed discussion (by department head)
    /// </summary>
    public void ApproveDiscussion(Guid discussionId, Guid approvedBy)
    {
        var committee = _discussionCommittees.FirstOrDefault(c => c.Id == discussionId);
        if (committee == null)
            throw new InvalidOperationException("Discussion committee not found");

        committee.Approve(approvedBy);

        AddDomainEvent(new DomainEvents.DiscussionApprovedEvent(
            Id,
            discussionId,
            approvedBy,
            committee.ApprovedAt?? DateTimeOffset.UtcNow,
            committee.ScheduledDate?? DateTimeOffset.UtcNow));

        MarkAsUpdated();
    }

    /// <summary>
    /// Change discussion date/committee/room
    /// </summary>
    public void ChangeDiscussion(
        Guid discussionId,
        Guid changedBy,
        DateTimeOffset? newDate = null,
        Guid? newChairpersonId = null,
        IEnumerable<Guid>? newMemberIds = null,
        Guid? newRoomId = null,
        string? reason = null)
    {
        var committee = _discussionCommittees.FirstOrDefault(c => c.Id == discussionId);
        if (committee == null)
            throw new InvalidOperationException("Discussion committee not found");

        var oldDate = committee.ScheduledDate;
        var oldRoomId = committee.RoomId;

        // Update date if provided
        if (newDate.HasValue)
        {
            committee.UpdateScheduledDate(newDate.Value, changedBy, reason);
        }

        // Update chairperson if provided
        if (newChairpersonId.HasValue && newChairpersonId.Value != committee.ChairpersonId)
        {
            committee.ChangeChairperson(newChairpersonId.Value);
        }

        // Update members if provided
        if (newMemberIds != null)
        {
            var newMembersList = newMemberIds.ToList();
            var currentMembers = committee.MemberIds.ToList();

            // Remove members not in new list
            foreach (var member in currentMembers)
            {
                if (!newMembersList.Contains(member))
                {
                    committee.RemoveMember(member);
                }
            }

            // Add new members
            foreach (var member in newMembersList)
            {
                if (!currentMembers.Contains(member))
                {
                    committee.AddMember(member);
                }
            }
        }

        // Update room if provided
        if (newRoomId != committee.RoomId)
        {
            committee.AssignRoom(newRoomId, changedBy);
        }

        AddDomainEvent(new DomainEvents.DiscussionChangedEvent(
            Id,
            discussionId,
            oldDate,
            committee.ScheduledDate,
            oldRoomId,
            committee.RoomId,
            changedBy,
            reason));

        MarkAsUpdated();
    }

    /// <summary>
    /// Cancel a discussion
    /// </summary>
    public void CancelDiscussion(Guid discussionId, Guid cancelledBy, string? reason = null)
    {
        var committee = _discussionCommittees.FirstOrDefault(c => c.Id == discussionId);
        if (committee == null)
            throw new InvalidOperationException("Discussion committee not found");

        committee.Cancel(cancelledBy, reason);

        AddDomainEvent(new DomainEvents.DiscussionCancelledEvent(
            Id,
            discussionId,
            cancelledBy,
            reason));

        MarkAsUpdated();
    }
}