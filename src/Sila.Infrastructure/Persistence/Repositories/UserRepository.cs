using Microsoft.EntityFrameworkCore;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class UserRepository : IUserRepository
{
    private readonly ApplicationDbContext _context;

    public UserRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
    }

    public async Task<User?> GetByIdWithRolesAndPermissionsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        // Just return the user - we'll use separate queries for roles and permissions
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
    }

    public async Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Username == username, cancellationToken);
    }

    public async Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email, cancellationToken);
    }

    public async Task<User?> GetByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.StudentId == studentId, cancellationToken);
    }

    public async Task<User?> GetByStaffIdAsync(Guid staffId, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .Include(u => u.UserRoles) // تحميل UserRoles بشكل صريح
            .FirstOrDefaultAsync(u => u.StaffId == staffId, cancellationToken);
    }

    public async Task<IEnumerable<User>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .Include(u => u.UserRoles)
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Users.AnyAsync(u => u.Id == id, cancellationToken);
    }

    public async Task<bool> UsernameExistsAsync(string username, CancellationToken cancellationToken = default)
    {
        return await _context.Users.AnyAsync(u => u.Username == username, cancellationToken);
    }

    public async Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _context.Users.AnyAsync(u => u.Email == email, cancellationToken);
    }

    public async Task<bool> AnyAdminExistsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .Join(_context.UserRoles, u => u.Id, ur => ur.UserId, (u, ur) => new { u, ur })
            .Join(_context.Roles, x => x.ur.RoleId, r => r.Id, (x, r) => new { x.u, r })
            .AnyAsync(x => x.r.Name == "Admin", cancellationToken);
    }

    public async Task<List<string>> GetUserDirectPermissionsAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserPermissions
            .AsNoTracking() // تحسين الأداء
            .Where(up => up.UserId == userId)
            .Join(_context.Permissions.AsNoTracking(), up => up.PermissionId, p => p.Id, (up, p) => p.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<List<string>> GetUserRolePermissionsAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        // تحسين الاستعلام باستخدام طريقة أكثر كفاءة
        var roleIds = await _context.UserRoles
            .AsNoTracking()
            .Where(ur => ur.UserId == userId)
            .Select(ur => ur.RoleId)
            .ToListAsync(cancellationToken);

        if (!roleIds.Any())
            return new List<string>();

        return await _context.RolePermissions
            .AsNoTracking()
            .Where(rp => roleIds.Contains(rp.RoleId))
            .Join(_context.Permissions.AsNoTracking(), rp => rp.PermissionId, p => p.Id, (rp, p) => p.Name)
            .Distinct()
            .ToListAsync(cancellationToken);
    }

    public async Task<List<string>> GetUserRoleNamesAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserRoles
            .AsNoTracking() // تحسين الأداء
            .Where(ur => ur.UserId == userId)
            .Join(_context.Roles.AsNoTracking(), ur => ur.RoleId, r => r.Id, (ur, r) => r.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, List<string>>> GetAllUsersRoleNamesAsync(CancellationToken cancellationToken = default)
    {
        var userRoleNames = await _context.UserRoles
            .Join(_context.Roles, ur => ur.RoleId, r => r.Id, (ur, r) => new { ur.UserId, r.Name })
            .ToListAsync(cancellationToken);

        return userRoleNames
            .GroupBy(x => x.UserId)
            .ToDictionary(g => g.Key, g => g.Select(x => x.Name).ToList());
    }

    public async Task AddAsync(User user, CancellationToken cancellationToken = default)
    {
        await _context.Users.AddAsync(user, cancellationToken);
    }

    public void Update(User user)
    {
        _context.Users.Update(user);
    }

    public void Delete(User user)
    {
        _context.Users.Remove(user);
    }
}

