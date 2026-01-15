using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using BCrypt.Net;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.ValueObjects;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Seeding;

public static class DbSeeder
{
    private static readonly string DataPath = Path.Combine(
        AppDomain.CurrentDomain.BaseDirectory,
        "Persistence",
        "Seeding",
        "Data"
    );

    public static async Task SeedAsync(ApplicationDbContext context, ILogger logger)
    {
        // Seed Permissions
        await SeedPermissionsAsync(context, logger);

        // Seed Roles
        await SeedRolesAsync(context, logger);

        // Seed Role Permissions
        await SeedRolePermissionsAsync(context, logger);

        // Seed Academic Data (College, Department, Student, Staff)
        await SeedAcademicDataAsync(context, logger);

        // Seed Admin User
        await SeedAdminUserAsync(context, logger);
    }

    private static async Task SeedPermissionsAsync(ApplicationDbContext context, ILogger logger)
    {
        // if (await context.Permissions.AnyAsync())
        //     return;

        var config = await LoadConfigFromJson<PermissionsJsonWrapper>("permissions.json", logger);
        if (config?.Permissions == null)
            return;
        logger.LogInformation("Seeding Permissions...");
        var permissions = new List<Permission>();
        foreach (var permissionConfig in config.Permissions)
        {
            if (!await context.Permissions.AnyAsync(p => p.Name == permissionConfig.Name))
            {
                permissions.Add(Permission.Create(permissionConfig.Name, permissionConfig.ArabicName, permissionConfig.Category));
            }
        }
        // var permissions = config.Permissions.Select(p => 
        //     Permission.Create(p.Name, p.ArabicName, p.Category)
        // ).ToList();
        if (permissions.Any())
        {
        await context.Permissions.AddRangeAsync(permissions);
        await context.SaveChangesAsync();
        }
    }

    private static async Task SeedRolesAsync(ApplicationDbContext context, ILogger logger)
    {
        var config = await LoadConfigFromJson<RolesJsonWrapper>("roles.json", logger);
        if (config?.Roles == null)
            return;

        var rolesToCreate = new List<Role>();

        foreach (var roleConfig in config.Roles)
        {
            if (!await context.Roles.AnyAsync(r => r.Name == roleConfig.Name))
            {
                rolesToCreate.Add(Role.Create(roleConfig.Name, roleConfig.Description, roleConfig.IsActive));
            }
        }

        if (rolesToCreate.Any())
        {
            await context.Roles.AddRangeAsync(rolesToCreate);
            await context.SaveChangesAsync();
        }
    }

    private static async Task SeedRolePermissionsAsync(ApplicationDbContext context, ILogger logger)
    {
        var config = await LoadConfigFromJson<RolePermissionsJsonWrapper>("rolePermissions.json", logger);
        if (config?.RolePermissions == null)
            return;

        var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole != null)
{
    // Get existing admin permissions
    var existingAdminPermIds = await context.RolePermissions
        .Where(rp => rp.RoleId == adminRole.Id)
        .Select(rp => rp.PermissionId)
        .ToListAsync();

    // Get all permissions
    var allPermissions = await context.Permissions.ToListAsync();

    // Find missing permissions (permissions not yet assigned to Admin)
    var missingPermissions = allPermissions
        .Where(p => !existingAdminPermIds.Contains(p.Id))
        .ToList();

    if (missingPermissions.Any())
    {
        var newRolePermissions = missingPermissions
            .Select(p => RolePermission.Create(adminRole.Id, p.Id))
            .ToList();
            
        await context.RolePermissions.AddRangeAsync(newRolePermissions);
        await context.SaveChangesAsync();
        
        logger.LogInformation("Added {Count} missing permissions to Admin role", missingPermissions.Count);
    }
}

        foreach (var rolePermissionConfig in config.RolePermissions)
        {
            if (rolePermissionConfig.RoleName == "Admin")
                continue; // Already handled above

            var role = await context.Roles.FirstOrDefaultAsync(r => r.Name == rolePermissionConfig.RoleName);
            if (role == null)
                continue;

            var permissionNames = rolePermissionConfig.PermissionNames;
            if (permissionNames == null || !permissionNames.Any())
                continue;

            var permissions = await context.Permissions
                .Where(p => permissionNames.Contains(p.Name))
                .ToListAsync();

            var existingPermIds = await context.RolePermissions
                .Where(rp => rp.RoleId == role.Id)
                .Select(rp => rp.PermissionId)
                .ToListAsync();

            var rolePerms = permissions
                .Where(p => !existingPermIds.Contains(p.Id))
                .Select(p => RolePermission.Create(role.Id, p.Id))
                .ToList();

            if (rolePerms.Any())
            {
                await context.RolePermissions.AddRangeAsync(rolePerms);
                await context.SaveChangesAsync();
            }
        }
    }

    private static async Task SeedAcademicDataAsync(ApplicationDbContext context, ILogger logger)
    {
        var config = await LoadConfigFromJson<AcademicDataJsonWrapper>("academicData.json", logger);
        if (config?.AcademicData?.Colleges == null)
            return;

        foreach (var collegeConfig in config.AcademicData.Colleges)
        {
            // Get or create College
            var college = await context.Colleges
                .FirstOrDefaultAsync(c => c.Name == collegeConfig.Name);

            if (college == null)
            {
                college = College.Create(collegeConfig.Name, collegeConfig.Code);
                await context.Colleges.AddAsync(college);
                await context.SaveChangesAsync();
            }

            // Process Departments
            foreach (var deptConfig in collegeConfig.Departments)
            {
                // Get or create Department
                var department = await context.Departments
                    .FirstOrDefaultAsync(d => d.Name == deptConfig.Name && d.CollegeId == college.Id);

                if (department == null)
                {
                    department = Department.Create(deptConfig.Name, deptConfig.Code, college.Id);
                    await context.Departments.AddAsync(department);
                    await context.SaveChangesAsync();
                }

                // Process Department Head
                if (deptConfig.DepartmentHead != null)
                {
                    var deptHead = await context.UniversityStaff
                        .FirstOrDefaultAsync(s => s.StaffNumber == deptConfig.DepartmentHead.StaffNumber);

                    if (deptHead == null)
                    {
                        var academicRank = ParseAcademicRank(deptConfig.DepartmentHead.AcademicRank);
                        deptHead = UniversityStaff.Create(
                            deptConfig.DepartmentHead.StaffNumber,
                            deptConfig.DepartmentHead.Name,
                            deptConfig.DepartmentHead.Email,
                            academicRank,
                            department.Id,
                            deptConfig.DepartmentHead.IsHead
                        );
                        await context.UniversityStaff.AddAsync(deptHead);
                        await context.SaveChangesAsync();
                    }

                    // Assign as department head if not already assigned
                    if (!department.HeadId.HasValue || department.HeadId != deptHead.Id)
                    {
                        department.AssignHead(deptHead.Id);
                        context.Departments.Update(department);
                        await context.SaveChangesAsync();
                    }
                }

                // Process Staff
                if (deptConfig.Staff != null)
                {
                    foreach (var staffConfig in deptConfig.Staff)
                    {
                        var staff = await context.UniversityStaff
                            .FirstOrDefaultAsync(s => s.StaffNumber == staffConfig.StaffNumber);

                        if (staff == null)
                        {
                            var academicRank = ParseAcademicRank(staffConfig.AcademicRank);
                            staff = UniversityStaff.Create(
                                staffConfig.StaffNumber,
                                staffConfig.Name,
                                staffConfig.Email,
                                academicRank,
                                department.Id,
                                staffConfig.IsHead
                            );
                            await context.UniversityStaff.AddAsync(staff);
                            await context.SaveChangesAsync();
                        }
                    }
                }

                // Process Students
                if (deptConfig.Students != null)
                {
                    foreach (var studentConfig in deptConfig.Students)
                    {
                        var student = await context.Students
                            .FirstOrDefaultAsync(s => s.StudentNumber == studentConfig.StudentNumber);

                        if (student == null)
                        {
                            student = Student.Create(
                                studentConfig.StudentNumber,
                                studentConfig.Name,
                                studentConfig.Email,
                                department.Id
                            );
                            await context.Students.AddAsync(student);
                            await context.SaveChangesAsync();
                        }
                    }
                }
            }
        }
    }

    private static async Task SeedAdminUserAsync(ApplicationDbContext context, ILogger logger)
    {
        var config = await LoadConfigFromJson<AdminUserJsonWrapper>("adminUser.json", logger);
        if (config?.AdminUser == null)
            return;

        var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole == null)
            return;

        // Check if admin user already exists
        var existingAdmin = await context.Users
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.UserRoles.Any(ur => ur.RoleId == adminRole.Id));

        if (existingAdmin != null)
            return;

        // Hash password
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(config.AdminUser.Password, BCrypt.Net.BCrypt.GenerateSalt(12));

        // Create admin user
        var adminUser = User.Create(
            config.AdminUser.Username,
            config.AdminUser.Email,
            passwordHash,
            UserType.FromString(config.AdminUser.UserType),
            VerificationMethod.FromString(config.AdminUser.VerificationMethod),
            null, // StudentId
            null, // StaffId
            config.AdminUser.PhoneNumber
        );

        // Activate account
        adminUser.MarkEmailAsVerified();
        adminUser.Activate();

        // Assign Admin role
        var userRole = UserRole.Create(adminUser.Id, adminRole.Id);
        adminUser.AddRole(userRole);

        await context.Users.AddAsync(adminUser);
        await context.SaveChangesAsync();
    }

    private static async Task<T?> LoadConfigFromJson<T>(string fileName, ILogger logger) where T : class
    {
        try
        {
            // Get the assembly location
            var assemblyLocation = typeof(DbSeeder).Assembly.Location;
            var assemblyDirectory = Path.GetDirectoryName(assemblyLocation);
            
            // Try multiple paths
            var possiblePaths = new[]
            {
                Path.Combine(assemblyDirectory ?? "", "Persistence", "Seeding", "Data", fileName),
                Path.Combine(assemblyDirectory ?? "", "Data", fileName),
                Path.Combine(Directory.GetCurrentDirectory(), "Persistence", "Seeding", "Data", fileName),
                Path.Combine(Directory.GetCurrentDirectory(), "Data", fileName),
                Path.Combine(DataPath, fileName)
            };

            string? filePath = null;
            foreach (var path in possiblePaths)
            {
                if (File.Exists(path))
                {
                    filePath = path;
                    break;
                }
            }

            if (filePath == null || !File.Exists(filePath))
            {
                logger.LogWarning("Configuration file not found: {FileName}. Searched in: {Paths}", 
                    fileName, string.Join(", ", possiblePaths));
                return null;
            }

            var jsonContent = await File.ReadAllTextAsync(filePath);
            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true,
                ReadCommentHandling = JsonCommentHandling.Skip
            };

            return JsonSerializer.Deserialize<T>(jsonContent, options);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error loading configuration file {FileName}", fileName);
            return null;
        }
    }

    private static AcademicRank ParseAcademicRank(string rank)
    {
        return rank switch
        {
            "TeachingAssistant" => AcademicRank.TeachingAssistant,
            "Lecturer" => AcademicRank.Lecturer,
            "AssistantProfessor" => AcademicRank.AssistantProfessor,
            "AssociateProfessor" => AcademicRank.AssociateProfessor,
            "Professor" => AcademicRank.Professor,
            _ => AcademicRank.Professor
        };
    }
}
