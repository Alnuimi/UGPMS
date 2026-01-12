using System.Collections.Generic;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a discussion committee assigned to evaluate a graduation project
/// Child Entity of GraduationProject Aggregate
/// </summary>
public class DiscussionCommittee : BaseEntity
{
    private readonly List<Guid> _memberIds = new();

    public Guid ProjectId { get; private set; }
    public Guid ChairpersonId { get; private set; }
    public  DateTimeOffset? ScheduledDate { get; private set; }
    public DiscussionStatus Status { get; private set; }
    public Guid? RoomId { get; private set; }
    public Guid? ProposedBy { get; private set; }
    public Guid? ApprovedBy { get; private set; }
    public  DateTimeOffset? ApprovedAt { get; private set; }
    public string? CancellationReason { get; private set; }
    public Guid? ChangedBy { get; private set; }
    public  DateTimeOffset? ChangedAt { get; private set; }

    public IReadOnlyCollection<Guid> MemberIds => _memberIds.AsReadOnly();
    private const int MinMembers = 2;
    private const int MaxMembers = 5;

    // Private constructor for EF Core
    private DiscussionCommittee()
    {
        Status = DiscussionStatus.Proposed;
    }

    // Private constructor - only accessible through factory methods
    private DiscussionCommittee(
        Guid projectId,
        Guid chairpersonId,
        IEnumerable<Guid> memberIds,
        DateTimeOffset scheduledDate,
        Guid? roomId = null,
        Guid? proposedBy = null)
    {
        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        if (chairpersonId == Guid.Empty)
            throw new ArgumentException("Chairperson ID cannot be empty", nameof(chairpersonId));

        if (memberIds == null)
            throw new ArgumentNullException(nameof(memberIds));

        var membersList = memberIds.ToList();
        
        if (membersList.Count < MinMembers)
            throw new ArgumentException($"Committee must have at least {MinMembers} members", nameof(memberIds));

        if (membersList.Count > MaxMembers)
            throw new ArgumentException($"Committee cannot have more than {MaxMembers} members", nameof(memberIds));

        if (membersList.Contains(chairpersonId))
            throw new ArgumentException("Chairperson cannot be in the members list", nameof(memberIds));

        if (membersList.Any(id => id == Guid.Empty))
            throw new ArgumentException("Member IDs cannot be empty", nameof(memberIds));

        if (scheduledDate < DateTimeOffset.UtcNow)
            throw new ArgumentException("Scheduled date cannot be in the past", nameof(scheduledDate));

        ProjectId = projectId;
        ChairpersonId = chairpersonId;
        _memberIds.AddRange(membersList);
        ScheduledDate = scheduledDate;
        Status = DiscussionStatus.Proposed;
        RoomId = roomId;
        ProposedBy = proposedBy;
    }

    // Private constructor for EF Core reconstruction
    private DiscussionCommittee(
        Guid id,
        Guid projectId,
        Guid chairpersonId,
        IEnumerable<Guid> memberIds,
        DateTimeOffset? scheduledDate,
        DiscussionStatus status,
        Guid? roomId,
        Guid? proposedBy,
        Guid? approvedBy,
        DateTimeOffset? approvedAt,
        string? cancellationReason,
        Guid? changedBy,
        DateTimeOffset? changedAt) : base(id)
    {
        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        if (chairpersonId == Guid.Empty)
            throw new ArgumentException("Chairperson ID cannot be empty", nameof(chairpersonId));

        if (memberIds == null)
            throw new ArgumentNullException(nameof(memberIds));

        var membersList = memberIds.ToList();
        
        if (membersList.Count < MinMembers)
            throw new ArgumentException($"Committee must have at least {MinMembers} members", nameof(memberIds));

        if (membersList.Count > MaxMembers)
            throw new ArgumentException($"Committee cannot have more than {MaxMembers} members", nameof(memberIds));

        if (membersList.Contains(chairpersonId))
            throw new ArgumentException("Chairperson cannot be in the members list", nameof(memberIds));

        if (membersList.Any(id => id == Guid.Empty))
            throw new ArgumentException("Member IDs cannot be empty", nameof(memberIds));

        ProjectId = projectId;
        ChairpersonId = chairpersonId;
        _memberIds.AddRange(membersList);
        ScheduledDate = scheduledDate;
        Status = status;
        RoomId = roomId;
        ProposedBy = proposedBy;
        ApprovedBy = approvedBy;
        ApprovedAt = approvedAt;
        CancellationReason = cancellationReason;
        ChangedBy = changedBy;
        ChangedAt = changedAt;
    }

    /// <summary>
    /// Factory method to create a new DiscussionCommittee (proposed)
    /// </summary>
    public static DiscussionCommittee Create(
        Guid projectId,
        Guid chairpersonId,
        IEnumerable<Guid> memberIds,
        DateTimeOffset scheduledDate,
        Guid? roomId = null,
        Guid? proposedBy = null)
    {
        var committee = new DiscussionCommittee(projectId, chairpersonId, memberIds, scheduledDate, roomId, proposedBy);
        return committee;
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static DiscussionCommittee Reconstruct(
        Guid id,
        Guid projectId,
        Guid chairpersonId,
        IEnumerable<Guid> memberIds,
        DateTimeOffset? scheduledDate,
        DiscussionStatus status,
        Guid? roomId,
        Guid? proposedBy,
        Guid? approvedBy,
        DateTimeOffset? approvedAt,
        string? cancellationReason,
        Guid? changedBy,
        DateTimeOffset? changedAt)
    {
        return new DiscussionCommittee(
            id,
            projectId,
            chairpersonId,
            memberIds,
            scheduledDate,
            status,
            roomId,
            proposedBy,
            approvedBy,
            approvedAt,
            cancellationReason,
            changedBy,
            changedAt);
    }

    /// <summary>
    /// Update scheduled date (only if status allows changes)
    /// </summary>
    public void UpdateScheduledDate( DateTimeOffset scheduledDate, Guid changedBy, string? reason = null)
    {
        if (scheduledDate <  DateTimeOffset.UtcNow)
            throw new ArgumentException("Scheduled date cannot be in the past", nameof(scheduledDate));

        if (!Status.CanBeChanged())
            throw new InvalidOperationException($"Cannot change scheduled date when status is {Status.Value}");

        var oldDate = ScheduledDate;
        ScheduledDate = scheduledDate;
        ChangedBy = changedBy;
        ChangedAt =  DateTimeOffset.UtcNow;
        MarkAsUpdated();
    }

    /// <summary>
    /// Assign or change room
    /// </summary>
    public void AssignRoom(Guid? roomId, Guid changedBy)
    {
        if (!Status.CanBeChanged())
            throw new InvalidOperationException($"Cannot change room when status is {Status.Value}");

        var oldRoomId = RoomId;
        RoomId = roomId;
        ChangedBy = changedBy;
        ChangedAt =  DateTimeOffset.UtcNow;
        MarkAsUpdated();
    }

    /// <summary>
    /// Transition to PendingDepartmentReview status (automatic after proposal)
    /// </summary>
    public void MarkAsPendingReview()
    {
        if (!Status.CanTransitionTo(DiscussionStatus.PendingDepartmentReview))
            throw new InvalidOperationException($"Cannot transition from {Status.Value} to PendingDepartmentReview");

        Status = DiscussionStatus.PendingDepartmentReview;
        MarkAsUpdated();
    }

    /// <summary>
    /// Approve the discussion (by department head)
    /// </summary>
    public void Approve(Guid approvedBy)
    {
        if (!Status.CanTransitionTo(DiscussionStatus.Approved))
            throw new InvalidOperationException($"Cannot transition from {Status.Value} to Approved");

        Status = DiscussionStatus.Approved;
        ApprovedBy = approvedBy;
        ApprovedAt =  DateTimeOffset.UtcNow;
        MarkAsUpdated();
    }

    /// <summary>
    /// Cancel the discussion
    /// </summary>
    public void Cancel(Guid cancelledBy, string? reason = null)
    {
        if (!Status.CanBeCancelled())
            throw new InvalidOperationException($"Cannot cancel discussion when status is {Status.Value}");

        Status = DiscussionStatus.Cancelled;
        CancellationReason = reason;
        ChangedBy = cancelledBy;
        ChangedAt =  DateTimeOffset.UtcNow;
        MarkAsUpdated();
    }

    /// <summary>
    /// Check if the discussion can be changed based on days until scheduled date
    /// </summary>
    public bool CanBeChangedWithoutApproval()
    {
        if (!ScheduledDate.HasValue)
            return true;

        var daysUntil = (ScheduledDate.Value -  DateTimeOffset.UtcNow).TotalDays;
        return daysUntil >= 7; // More than 7 days: no approval needed
    }

    /// <summary>
    /// Check if the discussion can be cancelled based on days until scheduled date
    /// </summary>
    public bool CanBeCancelledWithoutApproval()
    {
        if (!ScheduledDate.HasValue)
            return true;

        var daysUntil = (ScheduledDate.Value -  DateTimeOffset.UtcNow).TotalDays;
        return daysUntil >= 14; // More than 14 days: no approval needed
    }

    public void AddMember(Guid memberId)
    {
        if (memberId == Guid.Empty)
            throw new ArgumentException("Member ID cannot be empty", nameof(memberId));

        if (_memberIds.Count >= MaxMembers)
            throw new InvalidOperationException($"Committee cannot have more than {MaxMembers} members");

        if (_memberIds.Contains(memberId))
            throw new InvalidOperationException("Member already exists in the committee");

        if (memberId == ChairpersonId)
            throw new InvalidOperationException("Cannot add chairperson as a member");

        _memberIds.Add(memberId);
        MarkAsUpdated();
    }

    public void RemoveMember(Guid memberId)
    {
        if (memberId == Guid.Empty)
            throw new ArgumentException("Member ID cannot be empty", nameof(memberId));

        if (_memberIds.Count <= MinMembers)
            throw new InvalidOperationException($"Committee must have at least {MinMembers} members");

        if (!_memberIds.Remove(memberId))
            throw new InvalidOperationException("Member not found in the committee");

        MarkAsUpdated();
    }

    public void ChangeChairperson(Guid newChairpersonId)
    {
        if (newChairpersonId == Guid.Empty)
            throw new ArgumentException("Chairperson ID cannot be empty", nameof(newChairpersonId));

        if (_memberIds.Contains(newChairpersonId))
            throw new InvalidOperationException("Chairperson cannot be in the members list");

        ChairpersonId = newChairpersonId;
        MarkAsUpdated();
    }
}

