using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.DomainEvents;

public class ResetPasswordDomainEvent : IDomainEvent
{
    public Guid UserId { get; }
    public DateTimeOffset OccurredOn { get; }

    public ResetPasswordDomainEvent(Guid userId)
    {
        UserId = userId;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}