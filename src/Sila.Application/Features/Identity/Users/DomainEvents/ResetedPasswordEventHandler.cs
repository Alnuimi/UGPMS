using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Email;
using Sila.Domain.Identity.DomainEvents;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Users.DomainEvents;

internal sealed class ResetedPasswordEventHandler
    : INotificationHandler<ResetPasswordDomainEvent>
{
    private readonly IUserRepository _userRepository;
    private readonly IEmailService  _emailService;
    private readonly ILogger<ResetedPasswordEventHandler> _logger;

    public ResetedPasswordEventHandler(
        IUserRepository  userRepository,
        IEmailService   emailService,
        ILogger<ResetedPasswordEventHandler> logger)
    {
        _userRepository = userRepository;
        _emailService = emailService;
        _logger = logger;
    }
    public async Task Handle(ResetPasswordDomainEvent notification, CancellationToken cancellationToken)
    {
       var user = await _userRepository.GetByIdAsync(notification.UserId, cancellationToken);
       if (user == null)
       {
           _logger.LogWarning("User with id {UserId} was not found, Skipping send token to email.", notification.UserId);
           return;
       }

       if (string.IsNullOrWhiteSpace(user.PasswordResetToken))
       {
           _logger.LogWarning("User with id {UserId} has not have password token, Skipping send token to email.", notification.UserId);
           return;
       }

       if (!user.IsActive)
       {
           _logger.LogWarning("User with id {UserId} is inactive, Skipping send token to email.", notification.UserId);
           return;
       }

       if (user.IsLockedOut)
       {
           _logger.LogWarning("User with id {UserId} is locked, Skipping send token to email.", notification.UserId);
           return;
       }

       if (!user.IsEmailVerified)
       {
           _logger.LogWarning("User with id {UserId} is not EmailVerified, Skipping send token to email.", notification.UserId);
           return;   
       }
       string url = $"http://silaapi.runasp.net/reset-password?token={user.PasswordResetToken}";
       var subject = "Sila - Password reset";
       await _emailService.SendAsync(user.Email, subject, url, "Reset Password");
       
       _logger.LogInformation("User with id {UserId} has been reset.", notification.UserId);
    }
}