using Microsoft.EntityFrameworkCore;
using Sila.Domain.Identity.Entities;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Seeding;

public static class DbSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // Seed Permissions
        await SeedPermissionsAsync(context);

        // Seed Roles
        await SeedRolesAsync(context);

        // Seed Role Permissions
        await SeedRolePermissionsAsync(context);
    }

    private static async Task SeedPermissionsAsync(ApplicationDbContext context)
    {
        if (await context.Permissions.AnyAsync())
            return;

        var permissions = new List<Permission>
        {
            // Academic Permissions
            new Permission("Colleges.Create", "إنشاء كلية", "Academic"),
            new Permission("Colleges.Read", "قراءة الكليات", "Academic"),
            new Permission("Colleges.Update", "تحديث كلية", "Academic"),
            new Permission("Colleges.Delete", "حذف كلية", "Academic"),
            
            new Permission("Departments.Create", "إنشاء قسم", "Academic"),
            new Permission("Departments.Read", "قراءة الأقسام", "Academic"),
            new Permission("Departments.Update", "تحديث قسم", "Academic"),
            new Permission("Departments.Delete", "حذف قسم", "Academic"),
            
            new Permission("Students.Create", "إنشاء طالب", "Academic"),
            new Permission("Students.Read", "قراءة الطلاب", "Academic"),
            new Permission("Students.Update", "تحديث طالب", "Academic"),
            new Permission("Students.Delete", "حذف طالب", "Academic"),
            
            new Permission("UniversityStaff.Create", "إنشاء عضو هيئة تدريس", "Academic"),
            new Permission("UniversityStaff.Read", "قراءة أعضاء هيئة التدريس", "Academic"),
            new Permission("UniversityStaff.Update", "تحديث عضو هيئة تدريس", "Academic"),
            new Permission("UniversityStaff.Delete", "حذف عضو هيئة تدريس", "Academic"),

            // Projects Permissions
            new Permission("Projects.Create", "إنشاء مشروع تخرج", "Projects"),
            new Permission("Projects.Read", "قراءة مشاريع التخرج", "Projects"),
            new Permission("Projects.Update", "تحديث مشروع تخرج", "Projects"),
            new Permission("Projects.Delete", "حذف مشروع تخرج", "Projects"),
            new Permission("Projects.AssignSupervisor", "تعيين مشرف", "Projects"),
            new Permission("Projects.AssignCommittee", "تعيين لجنة مناقشة", "Projects"),
            
            new Permission("Teams.Create", "إنشاء فريق", "Projects"),
            new Permission("Teams.Read", "قراءة الفرق", "Projects"),
            new Permission("Teams.Update", "تحديث فريق", "Projects"),
            new Permission("Teams.Delete", "حذف فريق", "Projects"),
            new Permission("Teams.ManageMembers", "إدارة أعضاء الفريق", "Projects"),
            
            new Permission("Proposals.Create", "إنشاء مقترح مشروع", "Projects"),
            new Permission("Proposals.Read", "قراءة المقترحات", "Projects"),
            new Permission("Proposals.Update", "تحديث مقترح", "Projects"),
            new Permission("Proposals.Delete", "حذف مقترح", "Projects"),
            new Permission("Proposals.Assign", "تعيين مقترح لفريق", "Projects"),
            
            new Permission("Deliverables.Submit", "تقديم تسليم", "Projects"),
            new Permission("Deliverables.Read", "قراءة التسليمات", "Projects"),
            new Permission("Deliverables.Update", "تحديث تسليم", "Projects"),
            new Permission("Deliverables.Evaluate", "تقييم تسليم", "Projects"),

            // Identity Permissions
            new Permission("Users.Create", "إنشاء مستخدم", "Identity"),
            new Permission("Users.Read", "قراءة المستخدمين", "Identity"),
            new Permission("Users.Update", "تحديث مستخدم", "Identity"),
            new Permission("Users.Delete", "حذف مستخدم", "Identity"),
            new Permission("Users.Lock", "قفل مستخدم", "Identity"),
            new Permission("Users.Unlock", "إلغاء قفل مستخدم", "Identity"),
            new Permission("Users.AssignRole", "تعيين دور لمستخدم", "Identity"),
            
            new Permission("Roles.Create", "إنشاء دور", "Identity"),
            new Permission("Roles.Read", "قراءة الأدوار", "Identity"),
            new Permission("Roles.Update", "تحديث دور", "Identity"),
            new Permission("Roles.Delete", "حذف دور", "Identity"),
            new Permission("Roles.AssignPermission", "تعيين صلاحية لدور", "Identity"),

            // Notifications
            new Permission("Notifications.Read", "قراءة الإشعارات", "Notifications"),
            new Permission("Notifications.Send", "إرسال إشعار", "Notifications"),
        };

        await context.Permissions.AddRangeAsync(permissions);
        await context.SaveChangesAsync();
    }

    private static async Task SeedRolesAsync(ApplicationDbContext context)
    {
        if (await context.Roles.AnyAsync())
            return;

        var roles = new List<Role>
        {
            new Role("Admin", "مدير النظام - يمتلك جميع الصلاحيات", true),
            new Role("DepartmentHead", "رئيس قسم - إدارة القسم والمشاريع", true),
            new Role("Supervisor", "مشرف - إدارة المشاريع المكلف بها", true),
            new Role("CommitteeMember", "عضو لجنة مناقشة - تقييم المشاريع", true),
            new Role("Student", "طالب - إدارة مشاريعه وفرقه", true),
        };

        await context.Roles.AddRangeAsync(roles);
        await context.SaveChangesAsync();
    }

    private static async Task SeedRolePermissionsAsync(ApplicationDbContext context)
    {
        if (await context.RolePermissions.AnyAsync())
            return;

        var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole == null)
            return;

        // Admin gets all permissions
        var allPermissions = await context.Permissions.ToListAsync();
        var rolePermissions = allPermissions.Select(p => new RolePermission(adminRole.Id, p.Id)).ToList();

        await context.RolePermissions.AddRangeAsync(rolePermissions);
        await context.SaveChangesAsync();

        // Department Head permissions
        var deptHeadRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "DepartmentHead");
        if (deptHeadRole != null)
        {
            var deptHeadPermissions = new[]
            {
                "Colleges.Read", "Departments.Read", "Departments.Update",
                "Students.Read", "Students.Create", "Students.Update",
                "UniversityStaff.Read", "UniversityStaff.Create", "UniversityStaff.Update",
                "Projects.Read", "Projects.Create", "Projects.Update", "Projects.AssignSupervisor", "Projects.AssignCommittee",
                "Teams.Read", "Proposals.Read", "Proposals.Create", "Proposals.Update", "Proposals.Assign",
                "Deliverables.Read", "Deliverables.Evaluate",
                "Users.Read", "Roles.Read",
                "Notifications.Read", "Notifications.Send"
            };

            var deptHeadPerms = await context.Permissions
                .Where(p => deptHeadPermissions.Contains(p.Name))
                .ToListAsync();

            var deptHeadRolePerms = deptHeadPerms.Select(p => new RolePermission(deptHeadRole.Id, p.Id)).ToList();
            await context.RolePermissions.AddRangeAsync(deptHeadRolePerms);
        }

        // Supervisor permissions
        var supervisorRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Supervisor");
        if (supervisorRole != null)
        {
            var supervisorPermissions = new[]
            {
                "Projects.Read", "Projects.Update",
                "Teams.Read", "Proposals.Read",
                "Deliverables.Read", "Deliverables.Evaluate",
                "Notifications.Read", "Notifications.Send"
            };

            var supervisorPerms = await context.Permissions
                .Where(p => supervisorPermissions.Contains(p.Name))
                .ToListAsync();

            var supervisorRolePerms = supervisorPerms.Select(p => new RolePermission(supervisorRole.Id, p.Id)).ToList();
            await context.RolePermissions.AddRangeAsync(supervisorRolePerms);
        }

        // Committee Member permissions
        var committeeRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "CommitteeMember");
        if (committeeRole != null)
        {
            var committeePermissions = new[]
            {
                "Projects.Read",
                "Deliverables.Read", "Deliverables.Evaluate",
                "Notifications.Read"
            };

            var committeePerms = await context.Permissions
                .Where(p => committeePermissions.Contains(p.Name))
                .ToListAsync();

            var committeeRolePerms = committeePerms.Select(p => new RolePermission(committeeRole.Id, p.Id)).ToList();
            await context.RolePermissions.AddRangeAsync(committeeRolePerms);
        }

        // Student permissions
        var studentRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Student");
        if (studentRole != null)
        {
            var studentPermissions = new[]
            {
                "Projects.Read",
                "Teams.Create", "Teams.Read", "Teams.Update", "Teams.ManageMembers",
                "Proposals.Read", "Proposals.Create",
                "Deliverables.Submit", "Deliverables.Read", "Deliverables.Update",
                "Notifications.Read"
            };

            var studentPerms = await context.Permissions
                .Where(p => studentPermissions.Contains(p.Name))
                .ToListAsync();

            var studentRolePerms = studentPerms.Select(p => new RolePermission(studentRole.Id, p.Id)).ToList();
            await context.RolePermissions.AddRangeAsync(studentRolePerms);
        }

        await context.SaveChangesAsync();
    }
}

