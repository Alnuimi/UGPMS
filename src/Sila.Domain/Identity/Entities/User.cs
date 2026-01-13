using System.Collections.Generic;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.DomainEvents;
using Sila.Domain.Identity.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a user in the system
/// Aggregate Root
/// </summary>
public class User : AggregateRoot
{
    private readonly List<UserRole> _userRoles = new();
    private readonly List<UserPermission> _userPermissions = new();
    private readonly List<RefreshToken> _refreshTokens = new();

    public string Username { get; private set; }
    public string Email { get; private set; }
    public string? PhoneNumber { get; private set; }
    public string PasswordHash { get; private set; }
    public UserType UserType { get; private set; } // Student or Staff
    public Guid? StudentId { get; private set; } // FK to Student
    public Guid? StaffId { get; private set; } // FK to UniversityStaff
    public bool IsEmailVerified { get; private set; }
    public bool IsWhatsAppVerified { get; private set; }
    public VerificationMethod PreferredVerificationMethod { get; private set; }
    public bool IsActive { get; private set; }
    public bool IsLocked { get; private set; }
    public DateTimeOffset? LockedUntil { get; private set; }
    public int FailedLoginAttempts { get; private set; }
    public DateTimeOffset? LastLoginDate { get; private set; }
    public DateTimeOffset? EmailVerificationTokenExpiry { get; private set; }
    public string? EmailVerificationToken { get; private set; }
    public DateTimeOffset? WhatsAppVerificationCodeExpiry { get; private set; }
    public string? WhatsAppVerificationCode { get; private set; }
    public string? PasswordResetToken { get; private set; }
    public DateTimeOffset? PasswordResetTokenExpiry { get; private set; }

    public IReadOnlyCollection<UserRole> UserRoles => _userRoles.AsReadOnly();
    public IReadOnlyCollection<UserPermission> UserPermissions => _userPermissions.AsReadOnly();
    public IReadOnlyCollection<RefreshToken> RefreshTokens => _refreshTokens.AsReadOnly();

    // Private constructor for EF Core
    private User()
    {
        Username = string.Empty;
        Email = string.Empty;
        PasswordHash = string.Empty;
        UserType = UserType.Student;
        PreferredVerificationMethod = VerificationMethod.Email;
    }

    // Private constructor - only accessible through factory methods
    private User(
        string username,
        string email,
        string passwordHash,
        UserType userType,
        VerificationMethod preferredVerificationMethod,
        Guid? studentId = null,
        Guid? staffId = null,
        string? phoneNumber = null)
    {
        if (string.IsNullOrWhiteSpace(username))
            throw new ArgumentException("Username cannot be null or empty", nameof(username));

        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new ArgumentException("Password hash cannot be null or empty", nameof(passwordHash));

        if (userType == null)
            throw new ArgumentNullException(nameof(userType));

        if (preferredVerificationMethod == null)
            throw new ArgumentNullException(nameof(preferredVerificationMethod));

        if (userType == UserType.Student && !studentId.HasValue)
            throw new ArgumentException("Student ID is required for Student user type", nameof(studentId));

        if (userType == UserType.Staff && !staffId.HasValue)
            throw new ArgumentException("Staff ID is required for Staff user type", nameof(staffId));

        Username = username;
        Email = email;
        PhoneNumber = phoneNumber;
        PasswordHash = passwordHash;
        UserType = userType;
        PreferredVerificationMethod = preferredVerificationMethod;
        StudentId = studentId;
        StaffId = staffId;
        IsEmailVerified = false;
        IsWhatsAppVerified = false;
        IsActive = true;
        IsLocked = false;
        FailedLoginAttempts = 0;
        AddDomainEvent(new UserRegisteredDomainEvent(Id, Email));
    }

    /// <summary>
    /// Factory method to create a new User
    /// </summary>
    public static User Create(
        string username,
        string email,
        string passwordHash,
        UserType userType,
        VerificationMethod preferredVerificationMethod,
        Guid? studentId = null,
        Guid? staffId = null,
        string? phoneNumber = null)
    {
        var user =new User(username, email, passwordHash, userType, preferredVerificationMethod, studentId, staffId, phoneNumber);
        
        return user;
    }

    public void UpdateEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        Email = email;
        IsEmailVerified = false; // Reset verification when email changes
        MarkAsUpdated();
    }

    public void UpdatePhoneNumber(string? phoneNumber)
    {
        PhoneNumber = phoneNumber;
        if (string.IsNullOrWhiteSpace(phoneNumber))
        {
            IsWhatsAppVerified = false; // Reset verification when phone is removed
        }
        MarkAsUpdated();
    }

    public void UpdatePasswordHash(string passwordHash)
    {
        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new ArgumentException("Password hash cannot be null or empty", nameof(passwordHash));

        PasswordHash = passwordHash;
      
        MarkAsUpdated();
    }

    public void MarkEmailAsVerified()
    {
        IsEmailVerified = true;
        EmailVerificationToken = null;
        EmailVerificationTokenExpiry = null;
        MarkAsUpdated();
    }

    public void MarkWhatsAppAsVerified()
    {
        IsWhatsAppVerified = true;
        WhatsAppVerificationCode = null;
        WhatsAppVerificationCodeExpiry = null;
        MarkAsUpdated();
    }

    public void SetEmailVerificationToken(string token, DateTime expiry)
    {
        EmailVerificationToken = token;
        EmailVerificationTokenExpiry = expiry;
        MarkAsUpdated();
    }

    public void SetWhatsAppVerificationCode(string code, DateTime expiry)
    {
        WhatsAppVerificationCode = code;
        WhatsAppVerificationCodeExpiry = expiry;
        MarkAsUpdated();
    }

    public void SetPasswordResetToken(string token, DateTime expiry)
    {
        PasswordResetToken = token;
        PasswordResetTokenExpiry = expiry;
        MarkAsUpdated();
        AddDomainEvent(new ResetPasswordDomainEvent(Id));
    }

    public void ClearPasswordResetToken()
    {
        PasswordResetToken = null;
        PasswordResetTokenExpiry = null;
        MarkAsUpdated();
    }

    public void RecordSuccessfulLogin()
    {
        LastLoginDate = DateTime.UtcNow;
        FailedLoginAttempts = 0;
        MarkAsUpdated();
    }

    public void RecordFailedLogin()
    {
        FailedLoginAttempts++;
        
        // Lock account after 5 failed attempts for 30 minutes
        if (FailedLoginAttempts >= 5)
        {
            IsLocked = true;
            LockedUntil = DateTime.UtcNow.AddMinutes(30);
        }
        
        MarkAsUpdated();
    }

    public void Lock(TimeSpan? lockDuration = null)
    {
        IsLocked = true;
        LockedUntil = DateTimeOffset.UtcNow.Add(lockDuration ?? TimeSpan.FromMinutes(30));
        MarkAsUpdated();
    }

    public void Unlock()
    {
        IsLocked = false;
        LockedUntil = null;
        FailedLoginAttempts = 0;
        MarkAsUpdated();
    }

    public void Activate()
    {
        IsActive = true;
        MarkAsUpdated();
    }

    public void Deactivate()
    {
        IsActive = false;
        MarkAsUpdated();
    }

    public void AddRole(UserRole userRole)
    {
        if (userRole == null)
            throw new ArgumentNullException(nameof(userRole));

        if (_userRoles.Any(ur => ur.RoleId == userRole.RoleId))
            throw new InvalidOperationException("User already has this role");

        _userRoles.Add(userRole);
        // MarkAsUpdated();
    }

    public void RemoveRole(Guid roleId)
    {
        var userRole = _userRoles.FirstOrDefault(ur => ur.RoleId == roleId);
        if (userRole == null)
            throw new InvalidOperationException("User does not have this role");

        _userRoles.Remove(userRole);
        // MarkAsUpdated();
    }

    public void AddPermission(UserPermission userPermission)
    {
        if (userPermission == null)
            throw new ArgumentNullException(nameof(userPermission));

        if (_userPermissions.Any(up => up.PermissionId == userPermission.PermissionId))
            throw new InvalidOperationException("User already has this permission");

        _userPermissions.Add(userPermission);
        // MarkAsUpdated();
    }

    public void RemovePermission(Guid permissionId)
    {
        var userPermission = _userPermissions.FirstOrDefault(up => up.PermissionId == permissionId);
        if (userPermission == null)
            throw new InvalidOperationException("User does not have this permission");

        _userPermissions.Remove(userPermission);
        // MarkAsUpdated();
    }

    public void AddRefreshToken(RefreshToken refreshToken)
    {
        if (refreshToken == null)
            throw new ArgumentNullException(nameof(refreshToken));

        if (refreshToken.UserId != Id)
            throw new InvalidOperationException("Refresh token does not belong to this user");

        _refreshTokens.Add(refreshToken);
        // MarkAsUpdated();
    }

    public void RevokeRefreshToken(string token, string? replacedByToken = null)
    {
        var refreshToken = _refreshTokens.FirstOrDefault(rt => rt.Token == token);
        if (refreshToken != null)
        {
            refreshToken.Revoke(replacedByToken);
            // MarkAsUpdated();
        }
    }

    public void RevokeAllRefreshTokens()
    {
        foreach (var token in _refreshTokens.Where(rt => rt.IsActive))
        {
            token.Revoke();
        }
        // MarkAsUpdated();
    }

    public bool IsLockedOut => IsLocked && LockedUntil.HasValue && DateTimeOffset.UtcNow < LockedUntil.Value;

    private static bool IsValidEmail(string email)
    {
        try
        {
            var addr = new System.Net.Mail.MailAddress(email);
            return addr.Address == email;
        }
        catch
        {
            return false;
        }
    }
}

