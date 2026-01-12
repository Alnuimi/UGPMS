using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised when a team member is invited
/// </summary>
public class TeamMemberInvitedEvent : IDomainEvent
{
    public Guid TeamId { get; }
    public Guid LeaderId { get; }
    public Guid InvitedStudentId { get; }
    public DateTimeOffset OccurredOn { get; }

    public TeamMemberInvitedEvent(
        Guid teamId,
        Guid leaderId,
        Guid invitedStudentId,
        DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        LeaderId = leaderId;
        InvitedStudentId = invitedStudentId;
        OccurredOn = occurredOn;
    }
}

