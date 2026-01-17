namespace Sila.Application.Features.Identity.Users.Dtos;

public class UserDto
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string UserType { get; set; } = string.Empty;
    public bool IsEmailVerified { get; set; }
    public bool IsWhatsAppVerified { get; set; }
    public bool IsActive { get; set; }
    public bool IsLocked { get; set; }
    public DateTimeOffset? LockedUntil { get; set; }
    public DateTimeOffset? LastLoginDate { get; set; }
    public List<string> Roles { get; set; } = new();
    public string? StudentName { get; set; }
    public string? StaffName { get; set; }
    public string? DepartmentName { get; set; }
    public string? StaffNumber { get; set; }
    public string? StudentNumber { get; set; }
    public DateTimeOffset CreateAt { get; set; }
}

public class UserDetailDto
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string UserType { get; set; } = string.Empty;
    public Guid? StudentId { get; set; }
    public Guid? StaffId { get; set; }
    public bool IsEmailVerified { get; set; }
    public bool IsWhatsAppVerified { get; set; }
    public bool IsActive { get; set; }
    public bool IsLocked { get; set; }
    public DateTimeOffset? LockedUntil { get; set; }
    public DateTimeOffset? LastLoginDate { get; set; }
    public List<string> Roles { get; set; } = new();
    public List<string> Permissions { get; set; } = new();
}

