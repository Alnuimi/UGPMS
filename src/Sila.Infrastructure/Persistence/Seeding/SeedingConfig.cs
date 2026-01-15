namespace Sila.Infrastructure.Persistence.Seeding;

public class SeedingConfig
{
    public List<PermissionConfig> Permissions { get; set; } = new();
    public List<RoleConfig> Roles { get; set; } = new();
    public List<RolePermissionConfig> RolePermissions { get; set; } = new();
    public AcademicDataConfig AcademicData { get; set; } = new();
    public AdminUserConfig AdminUser { get; set; } = new();
}

public class PermissionConfig
{
    public string Name { get; set; } = string.Empty;
    public string ArabicName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
}

public class RoleConfig
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class RolePermissionConfig
{
    public string RoleName { get; set; } = string.Empty;
    public List<string> PermissionNames { get; set; } = new();
}

public class AcademicDataConfig
{
    public List<CollegeConfig> Colleges { get; set; } = new();
}

public class CollegeConfig
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public List<DepartmentConfig> Departments { get; set; } = new();
}

public class DepartmentConfig
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public DepartmentHeadConfig? DepartmentHead { get; set; }
    public List<StaffConfig> Staff { get; set; } = new();
    public List<StudentConfig> Students { get; set; } = new();
}

public class DepartmentHeadConfig
{
    public string StaffNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AcademicRank { get; set; } = "Professor";
    public bool IsHead { get; set; } = true;
}

public class StaffConfig
{
    public string StaffNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AcademicRank { get; set; } = "Professor";
    public bool IsHead { get; set; } = false;
}

public class StudentConfig
{
    public string StudentNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
}

public class AdminUserConfig
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string UserType { get; set; } = "Admin";
    public string VerificationMethod { get; set; } = "Email";
}

// Wrapper classes for JSON deserialization
public class PermissionsJsonWrapper
{
    public List<PermissionConfig> Permissions { get; set; } = new();
}

public class RolesJsonWrapper
{
    public List<RoleConfig> Roles { get; set; } = new();
}

public class RolePermissionsJsonWrapper
{
    public List<RolePermissionConfig> RolePermissions { get; set; } = new();
}

public class AcademicDataJsonWrapper
{
    public AcademicDataConfig AcademicData { get; set; } = new();
}

public class AdminUserJsonWrapper
{
    public AdminUserConfig AdminUser { get; set; } = new();
}
