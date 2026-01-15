using Sila.Domain.Identity.Entities;

namespace Sila.Domain.Identity.Repositories;

/// <summary>
/// Repository interface for User aggregate
/// </summary>
public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<User?> GetByIdWithRolesAndPermissionsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<User?> GetByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task<User?> GetByStaffIdAsync(Guid staffId, CancellationToken cancellationToken = default);
    Task<Guid?> GetUserIdByStaffIdAsync(Guid staffId, CancellationToken cancellationToken = default);
    Task<IEnumerable<User>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> UsernameExistsAsync(string username, CancellationToken cancellationToken = default);
    Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default);
    Task<bool> AnyAdminExistsAsync(CancellationToken cancellationToken = default);
    Task<List<string>> GetUserDirectPermissionsAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<List<string>> GetUserRolePermissionsAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<List<string>> GetUserRoleNamesAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, List<string>>> GetAllUsersRoleNamesAsync(CancellationToken cancellationToken = default);
    Task AddAsync(User user, CancellationToken cancellationToken = default);
    void Update(User user);
    void Delete(User user);
    
    // UserPermission operations
    Task<bool> HasDirectPermissionAsync(Guid userId, Guid permissionId, CancellationToken cancellationToken = default);
    Task<bool> HasDirectRoleAsync(Guid id, Guid roleId, CancellationToken cancellationToken = default);
    Task AddUserPermissionAsync(UserPermission userPermission, CancellationToken cancellationToken = default);
    void RemoveUserPermission(UserPermission userPermission);
}

