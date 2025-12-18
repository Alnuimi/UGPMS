using Sila.Domain.Identity.Entities;
using System.Security.Claims;

namespace Sila.Infrastructure.Identity.Services;

/// <summary>
/// Service for JWT token generation and validation
/// </summary>
public interface IJwtService
{
    string GenerateAccessToken(User user, List<string> roles, List<string> permissions);
    RefreshToken GenerateRefreshToken(Guid userId);
    ClaimsPrincipal? GetPrincipalFromToken(string token);
    bool ValidateToken(string token);
}

