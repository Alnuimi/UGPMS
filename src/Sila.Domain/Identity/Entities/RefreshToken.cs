using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a refresh token for JWT authentication
/// </summary>
public class RefreshToken : BaseEntity
{
    public Guid UserId { get; private set; }
    public string Token { get; private set; }
    public DateTimeOffset ExpiryDate { get; private set; }
    public bool IsRevoked { get; private set; }
    public DateTimeOffset? RevokedDate { get; private set; }
    public string? ReplacedByToken { get; private set; }

    // Private constructor for EF Core
    private RefreshToken()
    {
        Token = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private RefreshToken(Guid userId, string token, DateTimeOffset expiryDate)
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

    // Private constructor for EF Core reconstruction
    private RefreshToken(Guid id, Guid userId, string token, DateTimeOffset expiryDate, bool isRevoked, DateTimeOffset? revokedDate, string? replacedByToken) : base(id)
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

    /// <summary>
    /// Factory method to create a new RefreshToken
    /// </summary>
    public static RefreshToken Create(Guid userId, string token, DateTimeOffset expiryDate)
    {
        return new RefreshToken(userId, token, expiryDate);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static RefreshToken Reconstruct(Guid id, Guid userId, string token, DateTimeOffset expiryDate, bool isRevoked, DateTimeOffset? revokedDate, string? replacedByToken)
    {
        return new RefreshToken(id, userId, token, expiryDate, isRevoked, revokedDate, replacedByToken);
    }

    public void Revoke(string? replacedByToken = null)
    {
        if (IsRevoked)
            return;

        IsRevoked = true;
        RevokedDate = DateTimeOffset.UtcNow;
        ReplacedByToken = replacedByToken;
        MarkAsUpdated();
    }

    public bool IsExpired => DateTimeOffset.UtcNow >= ExpiryDate;
    public bool IsActive => !IsRevoked && !IsExpired;
}

