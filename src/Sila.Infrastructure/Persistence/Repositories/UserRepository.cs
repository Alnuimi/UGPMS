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
            .Include(u => u.UserRoles) // Include UserRoles for Owned Entity support
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
    }

    public async Task<User?> GetByIdWithRolesAndPermissionsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .Include(u => u.UserRoles)
            .Include(u => u.UserPermissions)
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

    public async Task<Guid?> GetUserIdByStaffIdAsync(Guid staffId, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .AsNoTracking() // No tracking to avoid conflicts
            .Where(u => u.StaffId == staffId)
            .Select(u => (Guid?)u.Id)
            .FirstOrDefaultAsync(cancellationToken);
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
        // UserRole is now an Owned Entity, access through User
        var adminRole = await _context.Roles
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Name == "Admin", cancellationToken);

        if (adminRole == null)
            return false;

        return await _context.Users
            .AsNoTracking()
            .Include(u => u.UserRoles)
            .AnyAsync(u => u.UserRoles.Any(ur => ur.RoleId == adminRole.Id), cancellationToken);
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
        // UserRole is now an Owned Entity, access through User
        var user = await _context.Users
            .AsNoTracking()
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user == null || !user.UserRoles.Any())
            return new List<string>();

        var roleIds = user.UserRoles.Select(ur => ur.RoleId).ToList();

        return await _context.RolePermissions
            .AsNoTracking()
            .Where(rp => roleIds.Contains(rp.RoleId))
            .Join(_context.Permissions.AsNoTracking(), rp => rp.PermissionId, p => p.Id, (rp, p) => p.Name)
            .Distinct()
            .ToListAsync(cancellationToken);
    }

    public async Task<List<string>> GetUserRoleNamesAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        // UserRole is now an Owned Entity, access through User
        var user = await _context.Users
            .AsNoTracking()
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user == null || !user.UserRoles.Any())
            return new List<string>();

        var roleIds = user.UserRoles.Select(ur => ur.RoleId).ToList();

        return await _context.Roles
            .AsNoTracking()
            .Where(r => roleIds.Contains(r.Id))
            .Select(r => r.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, List<string>>> GetAllUsersRoleNamesAsync(CancellationToken cancellationToken = default)
    {
        // UserRole is now an Owned Entity, access through User
        var users = await _context.Users
            .AsNoTracking()
            .Include(u => u.UserRoles)
            .Where(u => u.UserRoles.Any())
            .ToListAsync(cancellationToken);

        var roleIds = users
            .SelectMany(u => u.UserRoles)
            .Select(ur => ur.RoleId)
            .Distinct()
            .ToList();

        var roles = await _context.Roles
            .AsNoTracking()
            .Where(r => roleIds.Contains(r.Id))
            .ToDictionaryAsync(r => r.Id, r => r.Name, cancellationToken);

        return users
            .Where(u => u.UserRoles.Any())
            .ToDictionary(
                u => u.Id,
                u => u.UserRoles
                    .Where(ur => roles.ContainsKey(ur.RoleId))
                    .Select(ur => roles[ur.RoleId])
                    .ToList()
            );
    }

    public async Task AddAsync(User user, CancellationToken cancellationToken = default)
    {
        await _context.Users.AddAsync(user, cancellationToken);
    }

    public void Update(User user)
    {
        var entry = _context.Entry(user);
        
        // If User is already tracked, EF Core will detect changes automatically
        // No need to attach or update - just ensure it's tracked
        if (entry.State == EntityState.Detached)
        {
            _context.Users.Attach(user);
        }
        
        // Ensure new UserRoles are marked as Added, not Modified
        // This is critical for Owned Entities to prevent concurrency exceptions
        // New UserRoles have CreatedAt very close to current time (within 1 second)
        var now = DateTime.UtcNow;
        foreach (var userRole in user.UserRoles)
        {
            var userRoleEntry = _context.Entry(userRole);
            // If UserRole is tracked as Modified but was just created (within last second), mark as Added
            if (userRoleEntry.State == EntityState.Modified && 
                userRole.CreatedAt >= now.AddSeconds(-1))
            {
                // This is a new UserRole that was just created, mark it as Added
                userRoleEntry.State = EntityState.Added;
            }
        }
    }

    public void Delete(User user)
    {
        _context.Users.Remove(user);
    }

    // UserPermission operations
    public async Task<bool> HasDirectPermissionAsync(Guid userId, Guid permissionId, CancellationToken cancellationToken = default)
    {
        return await _context.UserPermissions
            .AnyAsync(up => up.UserId == userId && up.PermissionId == permissionId, cancellationToken);
    }
    
    public async Task<bool> HasDirectRoleAsync(Guid id, Guid roleId, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            // .Include(u => u.UserRoles)
            .AnyAsync(u => u.Id == id && u.UserRoles.Any(ur => ur.RoleId == roleId), cancellationToken);
    }
    
    public async Task AddUserPermissionAsync(UserPermission userPermission, CancellationToken cancellationToken = default)
    {
        await _context.UserPermissions.AddAsync(userPermission, cancellationToken);
    }

    public void RemoveUserPermission(UserPermission userPermission)
    {
        _context.UserPermissions.Remove(userPermission);
    }
}

