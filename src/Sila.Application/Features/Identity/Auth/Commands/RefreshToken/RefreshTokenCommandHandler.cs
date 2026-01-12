using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Clock;

namespace Sila.Application.Features.Identity.Auth.Commands.RefreshToken;

internal sealed class RefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, Result<RefreshTokenResponse>>
{
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUserRepository _userRepository;
    private readonly IJwtService _jwtService;
    private readonly IPermissionService _permissionService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<RefreshTokenCommandHandler> _logger;
    private readonly IDateTimeProvider _dateTimeProvider;

    public RefreshTokenCommandHandler(
        IRefreshTokenRepository refreshTokenRepository,
        IUserRepository userRepository,
        IJwtService jwtService,
        IPermissionService permissionService,
        IUnitOfWork unitOfWork,
        ILogger<RefreshTokenCommandHandler> logger,
        IDateTimeProvider dateTimeProvider)
    {
        _refreshTokenRepository = refreshTokenRepository;
        _userRepository = userRepository;
        _jwtService = jwtService;
        _permissionService = permissionService;
        _unitOfWork = unitOfWork;
        _logger = logger;
        _dateTimeProvider = dateTimeProvider;
    }

    public async Task<Result<RefreshTokenResponse>> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        var refreshToken = await _refreshTokenRepository.GetByTokenAsync(request.RefreshToken, cancellationToken);

        if (refreshToken == null || !refreshToken.IsActive)
        {
            _logger.LogWarning("Invalid refresh token: {RefreshToken}",
                 request.RefreshToken);
                 
            return Result.Failure<RefreshTokenResponse>(Error.Unauthorized(
                "Auth.RefreshToken.Invalid",
                "Invalid refresh token",
                "The provided refresh token is invalid or has been revoked."
            ));
        }

        var user = await _userRepository.GetByIdWithRolesAndPermissionsAsync(refreshToken.UserId, cancellationToken);
        if (user == null || !user.IsActive)
        {
            _logger.LogWarning("User not found or inactive: {UserId}",
                 refreshToken.UserId);
                 
            return Result.Failure<RefreshTokenResponse>(Error.Unauthorized(
                "Auth.RefreshToken.UserInactive",
                "User not found or inactive",
                "The user associated with this refresh token is not found or inactive."
            ));
        }

        // Revoke old token
        var newRefreshToken = _jwtService.GenerateRefreshToken(user.Id);
        refreshToken.Revoke(newRefreshToken.Token);
        _refreshTokenRepository.Update(refreshToken);
        
             

        // Add new refresh token directly to repository
        await _refreshTokenRepository.AddAsync(newRefreshToken, cancellationToken);

        // Get user roles and permissions
        var roles = await _permissionService.GetUserRolesAsync(user.Id);
        var permissions = await _permissionService.GetUserPermissionsAsync(user.Id);

        // Generate new access token
        var accessToken = _jwtService.GenerateAccessToken(user, roles, permissions);

             
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var response = new RefreshTokenResponse
        {
            AccessToken = accessToken,
            RefreshToken = newRefreshToken.Token,
            AccessTokenExpiry = _dateTimeProvider.UtcNowOffSet.AddMinutes(15),
            RefreshTokenExpiry = newRefreshToken.ExpiryDate
        };
        
       
             
        return Result.Success(response);
    }
}

