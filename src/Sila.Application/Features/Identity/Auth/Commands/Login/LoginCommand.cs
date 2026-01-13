using MediatR;
using Sila.Application.Features.Identity.Auth.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.Login;

public class LoginCommand : IRequest<Result<LoginResponse>>
{
    public string UsernameOrEmail { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class LoginResponse
{
    public string AccessToken { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
    public DateTimeOffset AccessTokenExpiry { get; set; }
    public DateTimeOffset RefreshTokenExpiry { get; set; }
    public AuthUserDto User { get; set; } = null!;
}

