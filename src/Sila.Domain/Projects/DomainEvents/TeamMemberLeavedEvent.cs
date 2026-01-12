using System;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

public sealed class TeamMemberLeavedEvent : IDomainEvent
{
    public Guid TeamId { get; init;}
    public Guid StudentId { get; init;}
    public Guid MemberId {get; init;}
    public DateTimeOffset OccurredOn {get; init;}
    public TeamMemberLeavedEvent(Guid teamId, Guid studentId, Guid memberId, DateTimeOffset occurredOn)
    {
        TeamId = teamId;
        StudentId = studentId;
        MemberId = memberId;
        OccurredOn = occurredOn;
    }
}
