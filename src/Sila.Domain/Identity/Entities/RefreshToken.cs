using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a refresh token for JWT authentication
/// </summary>
public class RefreshToken : BaseEntity
{
    public Guid UserId { get; private set; }
    public string Token { get; private set; }
    public DateTime ExpiryDate { get; private set; }
    public bool IsRevoked { get; private set; }
    public DateTime? RevokedDate { get; private set; }
    public string? ReplacedByToken { get; private set; }

    private RefreshToken()
    {
        Token = string.Empty;
    } // For EF Core

    public RefreshToken(Guid userId, string token, DateTime expiryDate)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (string.IsNullOrWhiteSpace(token))
            throw new ArgumentException("Token cannot be null or empty", nameof(token));

        UserId = userId;
        Token = token;
        ExpiryDate = expiryDate;
        IsRevoked = false;
    }

    public RefreshToken(Guid id, Guid userId, string token, DateTime expiryDate, bool isRevoked, DateTime? revokedDate, string? replacedByToken) : base(id)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("User ID cannot be empty", nameof(userId));

        if (string.IsNullOrWhiteSpace(token))
            throw new ArgumentException("Token cannot be null or empty", nameof(token));

        UserId = userId;
        Token = token;
        ExpiryDate = expiryDate;
        IsRevoked = isRevoked;
        RevokedDate = revokedDate;
        ReplacedByToken = replacedByToken;
    }

    public void Revoke(string? replacedByToken = null)
    {
        if (IsRevoked)
            return;

        IsRevoked = true;
        RevokedDate = DateTime.UtcNow;
        ReplacedByToken = replacedByToken;
        MarkAsUpdated();
    }

    public bool IsExpired => DateTime.UtcNow >= ExpiryDate;
    public bool IsActive => !IsRevoked && !IsExpired;
}

