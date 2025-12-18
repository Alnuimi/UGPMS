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
    public DateTime OccurredOn { get; }

    public TeamMemberInvitedEvent(
        Guid teamId,
        Guid leaderId,
        Guid invitedStudentId,
        DateTime invitedDate)
    {
        TeamId = teamId;
        LeaderId = leaderId;
        InvitedStudentId = invitedStudentId;
        OccurredOn = DateTime.UtcNow;
    }
}

