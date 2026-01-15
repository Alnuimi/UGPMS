using Sila.Domain.Academic.Entities;

namespace Sila.Domain.Academic.Repositories;

/// <summary>
/// Repository interface for Department aggregate
/// </summary>
public interface IDepartmentRepository
{
    Task<Department?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Department?> GetByCodeAsync(string code, CancellationToken cancellationToken = default);
    Task<Department?> GetByHeadIdAsync(Guid headId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Department>> GetByCollegeIdAsync(Guid collegeId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Department>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetDepartmentNamesByIdsAsync(IEnumerable<Guid> departmentIds, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> HaveHeadAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default);
    Task AddAsync(Department department, CancellationToken cancellationToken = default);
    void Update(Department department);
    void Delete(Department department);
}

