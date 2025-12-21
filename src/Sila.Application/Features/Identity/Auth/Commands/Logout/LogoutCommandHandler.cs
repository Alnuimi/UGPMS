using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.Logout;

internal sealed class LogoutCommandHandler : IRequestHandler<LogoutCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public LogoutCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(LogoutCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdWithRolesAndPermissionsAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            return Result.Failure(Error.NotFound(
                "Auth.Logout.UserNotFound",
                "User not found",
                $"User with ID {request.UserId} does not exist."
            ));
        }

        if (!string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            // Revoke specific refresh token
            user.RevokeRefreshToken(request.RefreshToken);
        }
        else
        {
            // Revoke all refresh tokens
            user.RevokeAllRefreshTokens();
        }

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

