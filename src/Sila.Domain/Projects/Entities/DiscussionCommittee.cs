using System.Collections.Generic;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a discussion committee assigned to evaluate a graduation project
/// </summary>
public class DiscussionCommittee : BaseEntity
{
    private readonly List<Guid> _memberIds = new();

    public Guid ProjectId { get; private set; }
    public Guid ChairpersonId { get; private set; }
    public DateTime? ScheduledDate { get; private set; }

    public IReadOnlyCollection<Guid> MemberIds => _memberIds.AsReadOnly();
    private const int MinMembers = 2;
    private const int MaxMembers = 5;

    // Private constructor for EF Core
    private DiscussionCommittee() { }

    // Private constructor - only accessible through factory methods
    private DiscussionCommittee(Guid projectId, Guid chairpersonId, IEnumerable<Guid> memberIds, DateTime? scheduledDate = null)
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
    }

    // Private constructor for EF Core reconstruction
    private DiscussionCommittee(Guid id, Guid projectId, Guid chairpersonId, IEnumerable<Guid> memberIds, DateTime? scheduledDate) : base(id)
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
    }

    /// <summary>
    /// Factory method to create a new DiscussionCommittee
    /// </summary>
    public static DiscussionCommittee Create(Guid projectId, Guid chairpersonId, IEnumerable<Guid> memberIds, DateTime? scheduledDate = null)
    {
        return new DiscussionCommittee(projectId, chairpersonId, memberIds, scheduledDate);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static DiscussionCommittee Reconstruct(Guid id, Guid projectId, Guid chairpersonId, IEnumerable<Guid> memberIds, DateTime? scheduledDate)
    {
        return new DiscussionCommittee(id, projectId, chairpersonId, memberIds, scheduledDate);
    }

    public void UpdateScheduledDate(DateTime scheduledDate)
    {
        ScheduledDate = scheduledDate;
        MarkAsUpdated();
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

