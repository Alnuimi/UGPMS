using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team join request is approved
/// </summary>
public class TeamJoinRequestApprovedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid RequestId { get; }
    public Guid StudentId { get; }
    public DateTime OccurredOn { get; }

    public TeamJoinRequestApprovedEvent(
        Guid teamId,
        Guid requestId,
        Guid studentId,
        DateTime approvedDate)
    {
        TeamId = teamId;
        RequestId = requestId;
        StudentId = studentId;
        OccurredOn = DateTime.UtcNow;
    }
}

