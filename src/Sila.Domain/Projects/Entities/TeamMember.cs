using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a team member
/// </summary>
public class TeamMember : BaseEntity
{
    public Guid TeamId { get; private set; }
    public Guid StudentId { get; private set; }
    public Guid? JoinRequestId { get; private set; }
    public DateTimeOffset JoinedDate { get; private set; }
    public TeamMemberRole Role { get; private set; }

    // Private constructor for EF Core
    private TeamMember() { }

    // Private constructor - only accessible through factory methods
    private TeamMember(Guid teamId, Guid studentId, TeamMemberRole role, Guid? joinRequestId = null)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        TeamId = teamId;
        StudentId = studentId;
        Role = role;
        JoinRequestId = joinRequestId;
        JoinedDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private TeamMember(Guid id, Guid teamId, Guid studentId, TeamMemberRole role, DateTimeOffset joinedDate, Guid? joinRequestId = null) : base(id)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        TeamId = teamId;
        StudentId = studentId;
        Role = role;
        JoinedDate = joinedDate;
        JoinRequestId = joinRequestId;
    }

    /// <summary>
    /// Factory method to create a new TeamMember
    /// </summary>
    public static TeamMember Create(Guid teamId, Guid studentId, TeamMemberRole role, Guid? joinRequestId = null)
    {
        return new TeamMember(teamId, studentId, role, joinRequestId);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static TeamMember Reconstruct(Guid id, Guid teamId, Guid studentId, TeamMemberRole role, DateTimeOffset joinedDate, Guid? joinRequestId = null)
    {
        return new TeamMember(id, teamId, studentId, role, joinedDate, joinRequestId);
    }

    /// <summary>
    /// Updates the role of the member (internal use by Team aggregate)
    /// </summary>
    internal void UpdateRole(TeamMemberRole newRole)
    {
        if (newRole == Role)
            return;

        Role = newRole;
        MarkAsUpdated();
    }
}

/// <summary>
/// Enum representing team member role
/// </summary>
public enum TeamMemberRole
{
    Leader = 1,
    Member = 2
}

