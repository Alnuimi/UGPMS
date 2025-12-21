using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;

internal sealed class VerifyWhatsAppCommandHandler : IRequestHandler<VerifyWhatsAppCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public VerifyWhatsAppCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(VerifyWhatsAppCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByUsernameAsync(request.UsernameOrEmail, cancellationToken)
            ?? await _userRepository.GetByEmailAsync(request.UsernameOrEmail, cancellationToken);

        if (user == null)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.VerifyWhatsApp.UserNotFound",
                "User not found",
                "The provided username or email does not exist."
            ));
        }

        if (user.WhatsAppVerificationCode != request.Code)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.VerifyWhatsApp.InvalidCode",
                "Invalid verification code",
                "The provided WhatsApp verification code is incorrect."
            ));
        }

        if (user.WhatsAppVerificationCodeExpiry.HasValue && user.WhatsAppVerificationCodeExpiry.Value < DateTime.UtcNow)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.VerifyWhatsApp.CodeExpired",
                "Verification code has expired",
                "The WhatsApp verification code has expired. Please request a new code."
            ));
        }

        if (user.IsWhatsAppVerified)
        {
            return Result.Failure(Error.BusinessRule(
                "Auth.VerifyWhatsApp.AlreadyVerified",
                "WhatsApp is already verified",
                "This WhatsApp number has already been verified."
            ));
        }

        user.MarkWhatsAppAsVerified();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

