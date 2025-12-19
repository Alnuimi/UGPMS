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
            Permission.Create("Colleges.Create", "إنشاء كلية", "Academic"),
            Permission.Create("Colleges.Read", "قراءة الكليات", "Academic"),
            Permission.Create("Colleges.Update", "تحديث كلية", "Academic"),
            Permission.Create("Colleges.Delete", "حذف كلية", "Academic"),
            
            Permission.Create("Departments.Create", "إنشاء قسم", "Academic"),
            Permission.Create("Departments.Read", "قراءة الأقسام", "Academic"),
            Permission.Create("Departments.Update", "تحديث قسم", "Academic"),
            Permission.Create("Departments.Delete", "حذف قسم", "Academic"),
            
            Permission.Create("Students.Create", "إنشاء طالب", "Academic"),
            Permission.Create("Students.Read", "قراءة الطلاب", "Academic"),
            Permission.Create("Students.Update", "تحديث طالب", "Academic"),
            Permission.Create("Students.Delete", "حذف طالب", "Academic"),
            
            Permission.Create("UniversityStaff.Create", "إنشاء عضو هيئة تدريس", "Academic"),
            Permission.Create("UniversityStaff.Read", "قراءة أعضاء هيئة التدريس", "Academic"),
            Permission.Create("UniversityStaff.Update", "تحديث عضو هيئة تدريس", "Academic"),
            Permission.Create("UniversityStaff.Delete", "حذف عضو هيئة تدريس", "Academic"),

            // Projects Permissions
            Permission.Create("Projects.Create", "إنشاء مشروع تخرج", "Projects"),
            Permission.Create("Projects.Read", "قراءة مشاريع التخرج", "Projects"),
            Permission.Create("Projects.Update", "تحديث مشروع تخرج", "Projects"),
            Permission.Create("Projects.Delete", "حذف مشروع تخرج", "Projects"),
            Permission.Create("Projects.AssignSupervisor", "تعيين مشرف", "Projects"),
            Permission.Create("Projects.AssignCommittee", "تعيين لجنة مناقشة", "Projects"),
            
            Permission.Create("Teams.Create", "إنشاء فريق", "Projects"),
            Permission.Create("Teams.Read", "قراءة الفرق", "Projects"),
            Permission.Create("Teams.Update", "تحديث فريق", "Projects"),
            Permission.Create("Teams.Delete", "حذف فريق", "Projects"),
            Permission.Create("Teams.ManageMembers", "إدارة أعضاء الفريق", "Projects"),
            
            Permission.Create("Proposals.Create", "إنشاء مقترح مشروع", "Projects"),
            Permission.Create("Proposals.Read", "قراءة المقترحات", "Projects"),
            Permission.Create("Proposals.Update", "تحديث مقترح", "Projects"),
            Permission.Create("Proposals.Delete", "حذف مقترح", "Projects"),
            Permission.Create("Proposals.Assign", "تعيين مقترح لفريق", "Projects"),
            
            Permission.Create("Deliverables.Submit", "تقديم تسليم", "Projects"),
            Permission.Create("Deliverables.Read", "قراءة التسليمات", "Projects"),
            Permission.Create("Deliverables.Update", "تحديث تسليم", "Projects"),
            Permission.Create("Deliverables.Evaluate", "تقييم تسليم", "Projects"),

            // Identity Permissions
            Permission.Create("Users.Create", "إنشاء مستخدم", "Identity"),
            Permission.Create("Users.Read", "قراءة المستخدمين", "Identity"),
            Permission.Create("Users.Update", "تحديث مستخدم", "Identity"),
            Permission.Create("Users.Delete", "حذف مستخدم", "Identity"),
            Permission.Create("Users.Lock", "قفل مستخدم", "Identity"),
            Permission.Create("Users.Unlock", "إلغاء قفل مستخدم", "Identity"),
            Permission.Create("Users.AssignRole", "تعيين دور لمستخدم", "Identity"),
            
            Permission.Create("Roles.Create", "إنشاء دور", "Identity"),
            Permission.Create("Roles.Read", "قراءة الأدوار", "Identity"),
            Permission.Create("Roles.Update", "تحديث دور", "Identity"),
            Permission.Create("Roles.Delete", "حذف دور", "Identity"),
            Permission.Create("Roles.AssignPermission", "تعيين صلاحية لدور", "Identity"),

            // Notifications
            Permission.Create("Notifications.Read", "قراءة الإشعارات", "Notifications"),
            Permission.Create("Notifications.Send", "إرسال إشعار", "Notifications"),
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
            Role.Create("Admin", "مدير النظام - يمتلك جميع الصلاحيات", true),
            Role.Create("DepartmentHead", "رئيس قسم - إدارة القسم والمشاريع", true),
            Role.Create("Supervisor", "مشرف - إدارة المشاريع المكلف بها", true),
            Role.Create("CommitteeMember", "عضو لجنة مناقشة - تقييم المشاريع", true),
            Role.Create("Student", "طالب - إدارة مشاريعه وفرقه", true),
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
        var rolePermissions = allPermissions.Select(p => RolePermission.Create(adminRole.Id, p.Id)).ToList();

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

            var deptHeadRolePerms = deptHeadPerms.Select(p => RolePermission.Create(deptHeadRole.Id, p.Id)).ToList();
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

            var supervisorRolePerms = supervisorPerms.Select(p => RolePermission.Create(supervisorRole.Id, p.Id)).ToList();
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

            var committeeRolePerms = committeePerms.Select(p => RolePermission.Create(committeeRole.Id, p.Id)).ToList();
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

            var studentRolePerms = studentPerms.Select(p => RolePermission.Create(studentRole.Id, p.Id)).ToList();
            await context.RolePermissions.AddRangeAsync(studentRolePerms);
        }

        await context.SaveChangesAsync();
    }
}

