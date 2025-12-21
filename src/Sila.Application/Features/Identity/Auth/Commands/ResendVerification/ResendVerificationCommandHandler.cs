using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.ResendVerification;

internal sealed class ResendVerificationCommandHandler : IRequestHandler<ResendVerificationCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IVerificationService _verificationService;
    private readonly IUnitOfWork _unitOfWork;

    public ResendVerificationCommandHandler(
        IUserRepository userRepository,
        IVerificationService verificationService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _verificationService = verificationService;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(ResendVerificationCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByUsernameAsync(request.UsernameOrEmail, cancellationToken)
            ?? await _userRepository.GetByEmailAsync(request.UsernameOrEmail, cancellationToken);

        if (user == null)
        {
            return Result.Failure(Error.NotFound(
                "Auth.ResendVerification.UserNotFound",
                "User not found",
                $"User with username or email '{request.UsernameOrEmail}' does not exist."
            ));
        }

        if (user.PreferredVerificationMethod.Value == "Email")
        {
            if (user.IsEmailVerified)
            {
                return Result.Failure(Error.BusinessRule(
                    "Auth.ResendVerification.EmailAlreadyVerified",
                    "Email is already verified",
                    "This email address has already been verified."
                ));
            }

            var token = _verificationService.GenerateVerificationToken();
            user.SetEmailVerificationToken(token, DateTime.UtcNow.AddHours(24));
            await _verificationService.SendEmailVerificationAsync(user.Email, token);
        }
        else if (user.PreferredVerificationMethod.Value == "WhatsApp")
        {
            if (string.IsNullOrWhiteSpace(user.PhoneNumber))
            {
                return Result.Failure(Error.BusinessRule(
                    "Auth.ResendVerification.PhoneNumberNotSet",
                    "Phone number is not set",
                    "Phone number is required for WhatsApp verification but is not set for this user."
                ));
            }

            if (user.IsWhatsAppVerified)
            {
                return Result.Failure(Error.BusinessRule(
                    "Auth.ResendVerification.WhatsAppAlreadyVerified",
                    "WhatsApp is already verified",
                    "This WhatsApp number has already been verified."
                ));
            }

            var code = _verificationService.GenerateVerificationCode();
            user.SetWhatsAppVerificationCode(code, DateTime.UtcNow.AddMinutes(10));
            await _verificationService.SendWhatsAppVerificationAsync(user.PhoneNumber, code);
        }

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

