using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Identity.Auth.Dtos;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.Auth.Commands.Login;

internal sealed class LoginCommandHandler : IRequestHandler<LoginCommand, Result<LoginResponse>>
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtService _jwtService;
    private readonly IPermissionService _permissionService;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<LoginCommandHandler> _logger;

    public LoginCommandHandler(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IJwtService jwtService,
        IPermissionService permissionService,
        IRefreshTokenRepository refreshTokenRepository,
        IUnitOfWork unitOfWork,
        ILogger<LoginCommandHandler> logger)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _jwtService = jwtService;
        _permissionService = permissionService;
        _refreshTokenRepository = refreshTokenRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        // Find user by username or email
        var user = await _userRepository.GetByUsernameAsync(request.UsernameOrEmail, cancellationToken)
            ?? await _userRepository.GetByEmailAsync(request.UsernameOrEmail, cancellationToken);

        if (user == null)
        {
            _logger.LogWarning("User not found for username or email: {UsernameOrEmail}",
                 request.UsernameOrEmail);

            return Result.Failure<LoginResponse>(Error.Unauthorized(
                "Auth.Login.InvalidCredentials",
                "Invalid username or password",
                "The provided username/email or password is incorrect."
            ));
        }

        // Check if user is active
        if (!user.IsActive)
        {
            _logger.LogWarning("User is inactive: {UsernameOrEmail}",
                 request.UsernameOrEmail);
                 
            return Result.Failure<LoginResponse>(Error.Unauthorized(
                "Auth.Login.Inactive",
                "User account is inactive",
                "The user account has been deactivated. Please contact support."
            ));
        }

        // Check if user is locked
        if (user.IsLockedOut)
        {
            _logger.LogWarning("User is locked: {UsernameOrEmail}",
                 request.UsernameOrEmail);
                 
            return Result.Failure<LoginResponse>(Error.Unauthorized(
                "Auth.Login.Locked",
                $"Account is locked until {user.LockedUntil:yyyy-MM-dd HH:mm:ss}",
                "The account has been locked due to multiple failed login attempts."
            ));
        }

        if (!user.IsEmailVerified)
        {
            return Result.Failure<LoginResponse>(Error.Unauthorized(
                "Auth.Login.IsNotEmailVerified",
                $"Account is not verified email",
                "The account has not verified email."
            ));
        }
        
        // Verify password
        if (!_passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
        {
            _logger.LogWarning("Invalid password for user: {UsernameOrEmail}",
                 request.UsernameOrEmail);
                 
            user.RecordFailedLogin();
            _userRepository.Update(user);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return Result.Failure<LoginResponse>(Error.Unauthorized(
                "Auth.Login.InvalidCredentials",
                "Invalid username or password",
                "The provided username/email or password is incorrect."
            ));
        }

        // Get user roles and permissions
        var roles = await _permissionService.GetUserRolesAsync(user.Id);
        var permissions = await _permissionService.GetUserPermissionsAsync(user.Id);

        // Generate tokens
        var accessToken = _jwtService.GenerateAccessToken(user, roles, permissions);
        var refreshToken = _jwtService.GenerateRefreshToken(user.Id);

        // Save refresh token directly to repository
        await _refreshTokenRepository.AddAsync(refreshToken, cancellationToken);
        
        // Update user login info
        user.RecordSuccessfulLogin();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var response = new LoginResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken.Token,
            AccessTokenExpiry = DateTime.UtcNow.AddMinutes(15), // Should match JWT config
            RefreshTokenExpiry = refreshToken.ExpiryDate,
            User = new AuthUserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                UserType = user.UserType.Value,
                IsEmailVerified = user.IsEmailVerified,
                IsWhatsAppVerified = user.IsWhatsAppVerified,
                Roles = roles,
                Permissions = permissions
            }
        };

       

        return Result.Success(response);
    }
}

