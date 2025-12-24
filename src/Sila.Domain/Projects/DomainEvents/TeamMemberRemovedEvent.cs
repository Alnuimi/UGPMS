using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team member is removed
/// </summary>
public class TeamMemberRemovedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid StudentId { get; }
    public string Role { get; }
    public DateTime OccurredOn { get; }

    public TeamMemberRemovedEvent(
        Guid teamId,
        Guid studentId,
        string role,
        DateTime removedDate)
    {
        TeamId = teamId;
        StudentId = studentId;
        Role = role;
        OccurredOn = DateTime.UtcNow;
    }
}

