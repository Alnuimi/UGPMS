using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.ResetPassword;

internal sealed class ResetPasswordCommandHandler : IRequestHandler<ResetPasswordCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IUnitOfWork _unitOfWork;

    public ResetPasswordCommandHandler(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(ResetPasswordCommand request, CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var user = users.FirstOrDefault(u => u.PasswordResetToken == request.Token);

        if (user == null)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.ResetPassword.InvalidToken",
                "Invalid reset token",
                "The provided password reset token is invalid or does not exist."
            ));
        }

        if (user.PasswordResetTokenExpiry.HasValue && user.PasswordResetTokenExpiry.Value < DateTime.UtcNow)
        {
            return Result.Failure(Error.Unauthorized(
                "Auth.ResetPassword.TokenExpired",
                "Reset token has expired",
                "The password reset token has expired. Please request a new password reset."
            ));
        }

        var passwordHash = _passwordHasher.HashPassword(request.NewPassword);
        user.UpdatePasswordHash(passwordHash);
        user.ClearPasswordResetToken();

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

