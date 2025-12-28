using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.Auth.Commands.ChangePassword;

internal sealed class ChangePasswordCommandHandler : IRequestHandler<ChangePasswordCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ChangePasswordCommandHandler> _logger;

    public ChangePasswordCommandHandler(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IUnitOfWork unitOfWork,
        ILogger<ChangePasswordCommandHandler> logger)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result> Handle(ChangePasswordCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            _logger.LogWarning("User not found for ID: {UserId}",
                 request.UserId);

            return Result.Failure(Error.NotFound(
                "Auth.ChangePassword.UserNotFound",
                "User not found",
                $"User with ID {request.UserId} does not exist."
            ));
        }

        if (!_passwordHasher.VerifyPassword(request.CurrentPassword, user.PasswordHash))
        {
            _logger.LogWarning("Incorrect password for user: {UserId}",
                 request.UserId);

            return Result.Failure(Error.Unauthorized(
                "Auth.ChangePassword.IncorrectPassword",
                "Current password is incorrect",
                "The provided current password does not match the user's password."
            ));
        }

        var passwordHash = _passwordHasher.HashPassword(request.NewPassword);
        user.UpdatePasswordHash(passwordHash);

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
       
        return Result.Success();
    }
}

