using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.Auth.Commands.Logout;

internal sealed class LogoutCommandHandler : IRequestHandler<LogoutCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<LogoutCommandHandler> _logger;

    public LogoutCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork,
        ILogger<LogoutCommandHandler> logger)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result> Handle(LogoutCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdWithRolesAndPermissionsAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            _logger.LogWarning("User not found for ID: {UserId}",
                 request.UserId);
                 
            return Result.Failure(Error.NotFound(
                "Auth.Logout.UserNotFound",
                "User not found",
                $"User with ID {request.UserId} does not exist."
            ));
        }

        if (!string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            _logger.LogWarning("Revoking specific refresh token for user: {UserId}",
                 request.UserId);
                 
            // Revoke specific refresh token
            user.RevokeRefreshToken(request.RefreshToken);
        }
        else
        {
            _logger.LogWarning("Revoking all refresh tokens for user: {UserId}",
                 request.UserId);
                 
            // Revoke all refresh tokens
            user.RevokeAllRefreshTokens();
        }

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        
             
        return Result.Success();
    }
}

