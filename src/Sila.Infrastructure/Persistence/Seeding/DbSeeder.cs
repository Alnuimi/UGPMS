using Microsoft.EntityFrameworkCore;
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
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // Seed Permissions
        await SeedPermissionsAsync(context);

        // Seed Roles
        await SeedRolesAsync(context);

        // Seed Role Permissions
        await SeedRolePermissionsAsync(context);

        // Seed Academic Data (College, Department, Student, Staff)
        await SeedAcademicDataAsync(context);

        // Seed Admin User
        await SeedAdminUserAsync(context);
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
        var rolesToCreate = new List<Role>();

        // Check and add Admin role
        if (!await context.Roles.AnyAsync(r => r.Name == "Admin"))
        {
            rolesToCreate.Add(Role.Create("Admin", "مدير النظام - يمتلك جميع الصلاحيات", true));
        }

        // Check and add Staff role
        if (!await context.Roles.AnyAsync(r => r.Name == "Staff"))
        {
            rolesToCreate.Add(Role.Create("Staff", "عضو هيئة تدريس - الصلاحيات الأساسية", true));
        }

        // Check and add DepartmentHead role
        if (!await context.Roles.AnyAsync(r => r.Name == "DepartmentHead"))
        {
            rolesToCreate.Add(Role.Create("DepartmentHead", "رئيس قسم - إدارة القسم والمشاريع", true));
        }

        // Check and add Supervisor role
        if (!await context.Roles.AnyAsync(r => r.Name == "Supervisor"))
        {
            rolesToCreate.Add(Role.Create("Supervisor", "مشرف - إدارة المشاريع المكلف بها", true));
        }

        // Check and add CommitteeMember role
        if (!await context.Roles.AnyAsync(r => r.Name == "CommitteeMember"))
        {
            rolesToCreate.Add(Role.Create("CommitteeMember", "عضو لجنة مناقشة - تقييم المشاريع", true));
        }

        // Check and add Student role
        if (!await context.Roles.AnyAsync(r => r.Name == "Student"))
        {
            rolesToCreate.Add(Role.Create("Student", "طالب - إدارة مشاريعه وفرقه", true));
        }

        if (rolesToCreate.Any())
        {
            await context.Roles.AddRangeAsync(rolesToCreate);
            await context.SaveChangesAsync();
        }
    }

    private static async Task SeedRolePermissionsAsync(ApplicationDbContext context)
    {
        var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole == null)
            return;

        // Admin gets all permissions (only if not already assigned)
        var existingAdminPerms = await context.RolePermissions
            .Where(rp => rp.RoleId == adminRole.Id)
            .Select(rp => rp.PermissionId)
            .ToListAsync();

        if (existingAdminPerms.Count == 0)
        {
            var allPermissions = await context.Permissions.ToListAsync();
            var rolePermissions = allPermissions.Select(p => RolePermission.Create(adminRole.Id, p.Id)).ToList();
            await context.RolePermissions.AddRangeAsync(rolePermissions);
            await context.SaveChangesAsync();
        }

        // Staff permissions (basic permissions for all staff members)
        var staffRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Staff");
        if (staffRole != null)
        {
            var staffPermissions = new[]
            {
                "UniversityStaff.Read",  // للوصول إلى صفحة Staff و Supervisor Projects
                "Projects.Read",          // قراءة المشاريع
                "Notifications.Read"      // قراءة الإشعارات
            };

            var staffPerms = await context.Permissions
                .Where(p => staffPermissions.Contains(p.Name))
                .ToListAsync();

            var existingStaffPermIds = await context.RolePermissions
                .Where(rp => rp.RoleId == staffRole.Id)
                .Select(rp => rp.PermissionId)
                .ToListAsync();

            var staffRolePerms = staffPerms
                .Where(p => !existingStaffPermIds.Contains(p.Id))
                .Select(p => RolePermission.Create(staffRole.Id, p.Id))
                .ToList();

            if (staffRolePerms.Any())
            {
                await context.RolePermissions.AddRangeAsync(staffRolePerms);
                await context.SaveChangesAsync();
            }
        }

        // Department Head permissions (includes Staff permissions + additional permissions)
        var deptHeadRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "DepartmentHead");
        if (deptHeadRole != null)
        {
            var deptHeadPermissions = new[]
            {
                // Staff basic permissions
                "UniversityStaff.Read", "Projects.Read", "Notifications.Read",
                // Department Head additional permissions
                "Colleges.Read", "Departments.Read", "Departments.Update",
                "Students.Read", "Students.Create", "Students.Update",
                "UniversityStaff.Create", "UniversityStaff.Update",
                "Projects.Create", "Projects.Update", "Projects.AssignSupervisor", "Projects.AssignCommittee",
                "Teams.Read", "Proposals.Read", "Proposals.Create", "Proposals.Update", "Proposals.Assign",
                "Deliverables.Read", "Deliverables.Evaluate",
                "Users.Read", "Roles.Read",
                "Notifications.Send"
            };

            var deptHeadPerms = await context.Permissions
                .Where(p => deptHeadPermissions.Contains(p.Name))
                .ToListAsync();

            var existingDeptHeadPermIds = await context.RolePermissions
                .Where(rp => rp.RoleId == deptHeadRole.Id)
                .Select(rp => rp.PermissionId)
                .ToListAsync();

            var deptHeadRolePerms = deptHeadPerms
                .Where(p => !existingDeptHeadPermIds.Contains(p.Id))
                .Select(p => RolePermission.Create(deptHeadRole.Id, p.Id))
                .ToList();

            if (deptHeadRolePerms.Any())
            {
                await context.RolePermissions.AddRangeAsync(deptHeadRolePerms);
                await context.SaveChangesAsync();
            }
        }

        // Supervisor permissions
        var supervisorRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Supervisor");
        if (supervisorRole != null)
        {
            var supervisorPermissions = new[]
            {
                // Staff basic permissions
                "UniversityStaff.Read", "Projects.Read", "Notifications.Read",
                // Supervisor additional permissions
                "Projects.Update",
                "Teams.Read", "Proposals.Read",
                "Deliverables.Read", "Deliverables.Evaluate",
                "Notifications.Send"
            };

            var supervisorPerms = await context.Permissions
                .Where(p => supervisorPermissions.Contains(p.Name))
                .ToListAsync();

            var existingSupervisorPermIds = await context.RolePermissions
                .Where(rp => rp.RoleId == supervisorRole.Id)
                .Select(rp => rp.PermissionId)
                .ToListAsync();

            var supervisorRolePerms = supervisorPerms
                .Where(p => !existingSupervisorPermIds.Contains(p.Id))
                .Select(p => RolePermission.Create(supervisorRole.Id, p.Id))
                .ToList();

            if (supervisorRolePerms.Any())
            {
                await context.RolePermissions.AddRangeAsync(supervisorRolePerms);
                await context.SaveChangesAsync();
            }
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

            var existingCommitteePermIds = await context.RolePermissions
                .Where(rp => rp.RoleId == committeeRole.Id)
                .Select(rp => rp.PermissionId)
                .ToListAsync();

            var committeeRolePerms = committeePerms
                .Where(p => !existingCommitteePermIds.Contains(p.Id))
                .Select(p => RolePermission.Create(committeeRole.Id, p.Id))
                .ToList();

            if (committeeRolePerms.Any())
            {
                await context.RolePermissions.AddRangeAsync(committeeRolePerms);
                await context.SaveChangesAsync();
            }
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

            var existingStudentPermIds = await context.RolePermissions
                .Where(rp => rp.RoleId == studentRole.Id)
                .Select(rp => rp.PermissionId)
                .ToListAsync();

            var studentRolePerms = studentPerms
                .Where(p => !existingStudentPermIds.Contains(p.Id))
                .Select(p => RolePermission.Create(studentRole.Id, p.Id))
                .ToList();

            if (studentRolePerms.Any())
            {
                await context.RolePermissions.AddRangeAsync(studentRolePerms);
                await context.SaveChangesAsync();
            }
        }
    }

    private static async Task SeedAcademicDataAsync(ApplicationDbContext context)
    {
        // Get or create College
        var college = await context.Colleges
            .FirstOrDefaultAsync(c => c.Name == "كلية علوم الحاسب والمعلومات");
        
        if (college == null)
        {
            college = College.Create(
                "كلية علوم الحاسب والمعلومات",
                "CS"
            );
            await context.Colleges.AddAsync(college);
            await context.SaveChangesAsync();
        }

        // Get or create Department
        var department = await context.Departments
            .FirstOrDefaultAsync(d => d.Name == "قسم علوم الحاسب" && d.CollegeId == college.Id);
        
        if (department == null)
        {
            department = Department.Create(
                "قسم علوم الحاسب",
                "CS",
                college.Id
            );
            await context.Departments.AddAsync(department);
            await context.SaveChangesAsync();
        }

        // Ensure Department Head exists and is assigned
        UniversityStaff? deptHead = null;
        if (department.HeadId.HasValue)
        {
            deptHead = await context.UniversityStaff
                .FirstOrDefaultAsync(s => s.Id == department.HeadId.Value);
        }

        if (deptHead == null)
        {
            // Check if STAFF001 exists but not assigned as head
            var existingDeptHead = await context.UniversityStaff
                .FirstOrDefaultAsync(s => s.StaffNumber == "STAFF001");

            if (existingDeptHead == null)
            {
                deptHead = UniversityStaff.Create(
                    "STAFF001",
                    "د. رئيس القسم التجريبي",
                    "depthead@university.edu",
                    AcademicRank.Professor,
                    department.Id
                );
                await context.UniversityStaff.AddAsync(deptHead);
                await context.SaveChangesAsync();
            }
            else
            {
                deptHead = existingDeptHead;
            }

            // Assign as department head
            department.AssignHead(deptHead.Id);
            context.Departments.Update(department);
            await context.SaveChangesAsync();
        }

        // Ensure Supervisor exists (separate from department head)
        var supervisor = await context.UniversityStaff
            .FirstOrDefaultAsync(s => s.StaffNumber == "STAFF002");

        if (supervisor == null)
        {
            supervisor = UniversityStaff.Create(
                "STAFF002",
                "د. مشرف تجريبي",
                "supervisor@university.edu",
                AcademicRank.Professor,
                department.Id
            );
            await context.UniversityStaff.AddAsync(supervisor);
            await context.SaveChangesAsync();
        }

        // Ensure at least one Student exists
        var student = await context.Students
            .FirstOrDefaultAsync(s => s.StudentNumber == "2021001");

        if (student == null)
        {
            student = Student.Create(
                "2021001",
                "طالب تجريبي",
                "student@university.edu",
                department.Id
            );
            await context.Students.AddAsync(student);
            await context.SaveChangesAsync();
        }
    }

    private static async Task SeedAdminUserAsync(ApplicationDbContext context)
    {
        // التحقق إذا كان هناك مستخدم Admin موجود بالفعل
        var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
        if (adminRole == null)
            return; // لا يمكن إنشاء Admin بدون دور Admin

        // التحقق إذا كان هناك مستخدم لديه دور Admin
        var existingAdmin = await context.Users
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.UserRoles.Any(ur => ur.RoleId == adminRole.Id));

        if (existingAdmin != null)
            return; // يوجد Admin بالفعل

        // Hash كلمة المرور (استخدام BCrypt مباشرة)
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123", BCrypt.Net.BCrypt.GenerateSalt(12));

        // إنشاء مستخدم Admin بالبيانات المحددة (بدون StaffId أو StudentId)
        var adminUser = User.Create(
            "admin",
            "jusoor942@gmail.com",
            passwordHash,
            UserType.FromString("Admin"), // استخدام Admin بدلاً من Staff
            VerificationMethod.FromString("Email"),
            null, // StudentId
            null, // StaffId - Admin لا يحتاج StaffId
            "774480874" // رقم الهاتف المحدد
        );

        // تفعيل الحساب مباشرة (Admin لا يحتاج verification)
        adminUser.MarkEmailAsVerified();
        adminUser.Activate();

        // تعيين دور Admin قبل حفظ User
        var userRole = UserRole.Create(adminUser.Id, adminRole.Id);
        adminUser.AddRole(userRole);

        await context.Users.AddAsync(adminUser);
        await context.SaveChangesAsync();
    }
}

