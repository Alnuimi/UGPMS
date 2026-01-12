using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team join request is created
/// </summary>
public class TeamJoinRequestCreatedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid RequestId { get; }
    public Guid StudentId { get; }
    public string RequestType { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamJoinRequestCreatedEvent(
        Guid teamId,
        Guid requestId,
        Guid studentId,
        string requestType,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        RequestId = requestId;
        StudentId = studentId;
        RequestType = requestType;
        OccurredOn = occurredOn;
    }
}

