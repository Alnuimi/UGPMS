using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.ApplicationEvents;

public class VerificationCodeRequestedEvent : IDomainEvent
{
    public Guid UserId { get; }
    public  string Email { get; }
    public DateTimeOffset OccurredOn { get; }

    public VerificationCodeRequestedEvent(Guid userId, string email, DateTimeOffset occurredOn)
    {
        UserId = userId;
        Email = email;
        OccurredOn = occurredOn;
    }
}
//Sila.Application.Features.Identity.Auth.ApplicationEvents.VerificationCodeRequestedEvent