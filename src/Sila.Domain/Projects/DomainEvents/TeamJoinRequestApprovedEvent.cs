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
    
    /// <summary>
    /// The type of request: "ByLink" (student requested) or "ByInvitation" (team invited)
    /// </summary>
    public string RequestType { get; }
    
    public DateTimeOffset OccurredOn { get; }

    public TeamJoinRequestApprovedEvent(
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
