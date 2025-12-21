using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmail;

internal sealed class VerifyEmailCommandHandler : IRequestHandler<VerifyEmailCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public VerifyEmailCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(VerifyEmailCommand request, CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var user = users.FirstOrDefault(u => u.EmailVerificationToken == request.Token);

        if (user == null)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.VerifyEmail.InvalidToken",
                "Invalid verification token",
                "The provided email verification token is invalid or does not exist."
            ));
        }

        if (user.EmailVerificationTokenExpiry.HasValue && user.EmailVerificationTokenExpiry.Value < DateTime.UtcNow)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.VerifyEmail.TokenExpired",
                "Verification token has expired",
                "The email verification token has expired. Please request a new verification code."
            ));
        }

        if (user.IsEmailVerified)
        {
            return Result.Failure(Error.BusinessRule(
                "Auth.VerifyEmail.AlreadyVerified",
                "Email is already verified",
                "This email address has already been verified."
            ));
        }

        user.MarkEmailAsVerified();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

