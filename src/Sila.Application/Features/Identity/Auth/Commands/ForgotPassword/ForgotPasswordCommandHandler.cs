using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.Auth.Commands.ForgotPassword;

internal sealed class ForgotPasswordCommandHandler : IRequestHandler<ForgotPasswordCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IVerificationService _verificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ForgotPasswordCommandHandler> _logger;
    public ForgotPasswordCommandHandler(
        IUserRepository userRepository,
        IVerificationService verificationService,
        IUnitOfWork unitOfWork,
        ILogger<ForgotPasswordCommandHandler> logger)
    {
        _userRepository = userRepository;
        _verificationService = verificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result> Handle(ForgotPasswordCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        
        // Don't reveal if user exists or not (security best practice)
        // Always return success to prevent email enumeration attacks
        if (user == null)
        {
            _logger.LogWarning("User not found for email: {Email}",
                 request.Email);
            return Result.Success();
        }

        var resetToken = _verificationService.GenerateVerificationToken();
        user.SetPasswordResetToken(resetToken, DateTime.UtcNow.AddHours(1));

        // TODO: Send password reset email
        // await _emailService.SendPasswordResetEmailAsync(user.Email, resetToken);

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

       
        return Result.Success();
    }
}

