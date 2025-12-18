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
    public DateTime JoinedDate { get; private set; }
    public TeamMemberRole Role { get; private set; }

    private TeamMember() { } // For EF Core

    public TeamMember(Guid teamId, Guid studentId, TeamMemberRole role, Guid? joinRequestId = null)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        TeamId = teamId;
        StudentId = studentId;
        Role = role;
        JoinRequestId = joinRequestId;
        JoinedDate = DateTime.UtcNow;
    }

    public TeamMember(Guid id, Guid teamId, Guid studentId, TeamMemberRole role, DateTime joinedDate, Guid? joinRequestId = null) : base(id)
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
}

/// <summary>
/// Enum representing team member role
/// </summary>
public enum TeamMemberRole
{
    Leader = 1,
    Member = 2
}

