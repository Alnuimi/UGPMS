using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Caching;
using Sila.Application.Common.Clock;
using Sila.Application.Common.Email;
using Sila.Application.Common.Security;
using Sila.Application.Features.Identity.Auth.Commands;
using Sila.Application.Features.Identity.Users;
using Sila.Domain.Identity.DomainEvents;

namespace Sila.Application.Features.Identity.Auth.DomainEvents;

public class RegisterUserDomainEventHandler : INotificationHandler<UserRegisteredDomainEvent>
{
    private readonly IEmailService _emailService;
    private readonly ICacheService _cacheService;
    private readonly IVerificationCodeGenerator _verificationCodeGenerator;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly ILogger<RegisterUserDomainEventHandler> _logger;
    
    public RegisterUserDomainEventHandler(
        IEmailService emailService,
        ICacheService cacheService,
        IVerificationCodeGenerator verificationCodeGenerator,
        IDateTimeProvider dateTimeProvider,
        ILogger<RegisterUserDomainEventHandler> logger
        )
    {
        _emailService = emailService;
        _cacheService = cacheService;
        _verificationCodeGenerator = verificationCodeGenerator;
        _dateTimeProvider = dateTimeProvider;
        _logger = logger;
    }
    public async Task Handle(UserRegisteredDomainEvent notification, CancellationToken cancellationToken)
    {
        var code = _verificationCodeGenerator.Generate(6);
        
        var cacheItem = new EmailVerificationCacheItem
        {
            UserId = notification.UserId,
            Email = notification.Email,
            Code = code,
            CreatedAtUtc = _dateTimeProvider.UtcNow
        };
        
        var ttl = TimeSpan.FromMinutes(10);
                var cacheKey = CacheKeys.EmailVerification(notification.UserId, notification.Email);

        await _cacheService.SetAsync(
                    cacheKey,
                    cacheItem,
                    ttl,
                    cancellationToken);
        
        _logger.LogInformation(
            "Stored email verification code for user {UserId} with TTL {TtlMinutes} minutes.",
            notification.UserId,
            ttl.TotalMinutes);
        
        var subject = "Sila - Email verification code";
        
        await _emailService.SendAsync(
            notification.Email,
            subject,
            code);
    }
    
}