using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team join request is rejected
/// </summary>
public class TeamJoinRequestRejectedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid RequestId { get; }
    public Guid StudentId { get; }
    
    /// <summary>
    /// The type of request: "ByLink" (student requested) or "ByInvitation" (team invited)
    /// </summary>
    public string RequestType { get; }
    
    /// <summary>
    /// Optional rejection message
    /// </summary>
    public string? Message { get; }
    
    public DateTimeOffset OccurredOn { get; }

    public TeamJoinRequestRejectedEvent(
        Guid teamId,
        Guid requestId,
        Guid studentId,
        string requestType,
        string? message,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        RequestId = requestId;
        StudentId = studentId;
        RequestType = requestType;
        Message = message;
        OccurredOn = occurredOn;
    }
}

