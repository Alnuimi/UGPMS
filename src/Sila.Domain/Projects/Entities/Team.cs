using System.Collections.Generic;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a team of students
/// Aggregate Root
/// </summary>
public class Team : AggregateRoot
{
    private readonly List<TeamMember> _members = new();
    private readonly List<TeamJoinRequest> _joinRequests = new();

    public Guid? LeaderId { get; private set; }
    public Guid? ProjectId { get; private set; }
    public string JoinLink { get; private set; }
    public string? WhatsAppGroupLink { get; private set; }
    public int MaxMembers { get; private set; } = 4;

    public IReadOnlyCollection<TeamMember> Members => _members.AsReadOnly();
    public IReadOnlyCollection<TeamJoinRequest> JoinRequests => _joinRequests.AsReadOnly();

    // Private constructor for EF Core
    private Team()
    {
        JoinLink = string.Empty;
        LeaderId = null;
    }

    // Private constructor - only accessible through factory methods
    private Team(bool empty)
    {
        LeaderId = null;
        JoinLink = GenerateJoinLink();
        MaxMembers = 4;
        // Team starts empty - no members added automatically

        AddDomainEvent(new TeamCreatedEvent(Id, null, JoinLink, DateTime.UtcNow));
    }

    // Private constructor for EF Core reconstruction
    private Team(Guid id, Guid? leaderId, string joinLink, Guid? projectId = null, string? whatsAppGroupLink = null) : base(id)
    {
        if (string.IsNullOrWhiteSpace(joinLink))
            throw new ArgumentException("Join link cannot be null or empty", nameof(joinLink));

        LeaderId = leaderId;
        JoinLink = joinLink;
        ProjectId = projectId;
        WhatsAppGroupLink = whatsAppGroupLink;
        MaxMembers = 4;
    }

    /// <summary>
    /// Factory method to create a new empty Team (Jira-style)
    /// </summary>
    public static Team Create()
    {
        return new Team(true);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Team Reconstruct(Guid id, Guid? leaderId, string joinLink, Guid? projectId = null, string? whatsAppGroupLink = null)
    {
        return new Team(id, leaderId, joinLink, projectId, whatsAppGroupLink);
    }

    public void GenerateNewJoinLink()
    {
        JoinLink = GenerateJoinLink();
        MarkAsUpdated();
    }

    private string GenerateJoinLink()
    {
        // Generate a unique link using team ID and a random component
        var randomComponent = Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
        return $"TEAM-{Id.ToString("N")[..8].ToUpperInvariant()}-{randomComponent}";
    }

    public void AddMember(TeamMember member)
    {
        if (member == null)
            throw new ArgumentNullException(nameof(member));

        if (_members.Any(m => m.StudentId == member.StudentId))
            throw new InvalidOperationException("Student is already a member of this team");

        if (_members.Count >= MaxMembers)
            throw new InvalidOperationException($"Team has reached maximum capacity of {MaxMembers} members");

        if (LeaderId.HasValue && member.StudentId == LeaderId.Value && member.Role != TeamMemberRole.Leader)
            throw new InvalidOperationException("Leader must have Leader role");

        _members.Add(member);
        MarkAsUpdated();
    }

    public void RemoveMember(Guid memberId)
    {
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        if (member == null)
            throw new InvalidOperationException("Member not found in this team");

        if (LeaderId.HasValue && member.StudentId == LeaderId.Value)
            throw new InvalidOperationException("Cannot remove the team leader. Remove leader first using RemoveLeader()");

        _members.Remove(member);
        MarkAsUpdated();
    }

    /// <summary>
    /// Assigns a leader to the team from existing members
    /// </summary>
    public void AssignLeader(Guid studentId)
    {
        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        var member = _members.FirstOrDefault(m => m.StudentId == studentId);
        if (member == null)
            throw new InvalidOperationException("Student must be a member of the team before being assigned as leader");

        // If there's an existing leader, change their role to Member
        if (LeaderId.HasValue && LeaderId.Value != studentId)
        {
            var previousLeader = _members.FirstOrDefault(m => m.StudentId == LeaderId.Value);
            if (previousLeader != null)
            {
                previousLeader.UpdateRole(TeamMemberRole.Member);
            }
        }

        // Update new leader's role
        member.UpdateRole(TeamMemberRole.Leader);

        LeaderId = studentId;
        MarkAsUpdated();
    }

    /// <summary>
    /// Removes the current leader (changes role to Member)
    /// </summary>
    public void RemoveLeader()
    {
        if (!LeaderId.HasValue)
            throw new InvalidOperationException("Team does not have a leader");

        var leaderMember = _members.FirstOrDefault(m => m.StudentId == LeaderId.Value);
        if (leaderMember == null)
            throw new InvalidOperationException("Leader member not found");

        // Change leader's role to Member
        leaderMember.UpdateRole(TeamMemberRole.Member);

        LeaderId = null;
        MarkAsUpdated();
    }

    public void AssignProject(Guid projectId)
    {
        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        if (ProjectId.HasValue && ProjectId.Value != projectId)
            throw new InvalidOperationException("Team is already assigned to a different project");

        ProjectId = projectId;
        MarkAsUpdated();
    }

    public void UpdateWhatsAppGroupLink(string? link)
    {
        WhatsAppGroupLink = link;
        MarkAsUpdated();
    }

    public void AddJoinRequest(TeamJoinRequest request)
    {
        if (request == null)
            throw new ArgumentNullException(nameof(request));

        if (request.TeamId != Id)
            throw new InvalidOperationException("Join request does not belong to this team");

        if (_joinRequests.Any(r => r.Id == request.Id))
            throw new InvalidOperationException("Join request already exists");

        if (_joinRequests.Any(r => r.StudentId == request.StudentId && r.Status == ValueObjects.RequestStatus.Pending))
            throw new InvalidOperationException("Student already has a pending join request for this team");

        if (_members.Any(m => m.StudentId == request.StudentId))
            throw new InvalidOperationException("Student is already a member of this team");

        _joinRequests.Add(request);
        MarkAsUpdated();
        AddDomainEvent(new TeamJoinRequestCreatedEvent(Id, request.Id, request.StudentId, request.RequestType.Value, DateTime.UtcNow));
    }

    public void ApproveJoinRequest(Guid requestId, string? message = null)
    {
        var request = _joinRequests.FirstOrDefault(r => r.Id == requestId);
        if (request == null)
            throw new InvalidOperationException("Join request not found");

        request.Approve(message);

        // Add member to team
        var member = TeamMember.Create(Id, request.StudentId, TeamMemberRole.Member, requestId);
        AddMember(member);

        MarkAsUpdated();
        AddDomainEvent(new TeamJoinRequestApprovedEvent(Id, requestId, request.StudentId, DateTime.UtcNow));
    }

    public void RejectJoinRequest(Guid requestId, string? message = null)
    {
        var request = _joinRequests.FirstOrDefault(r => r.Id == requestId);
        if (request == null)
            throw new InvalidOperationException("Join request not found");

        request.Reject(message);
        MarkAsUpdated();
    }
}

