using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.DomainEvents;

public class UserRegisteredDomainEvent: IDomainEvent
{
    public Guid UserId { get; }
    public string Email { get; }
    public DateTimeOffset OccurredOn { get; }
    
    public UserRegisteredDomainEvent(Guid userId, string email)
    {
        UserId = userId;
        Email = email;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

