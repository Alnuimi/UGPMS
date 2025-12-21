using Sila.Domain.Academic.Entities;

namespace Sila.Domain.Academic.Repositories;

/// <summary>
/// Repository interface for College aggregate
/// </summary>
public interface ICollegeRepository
{
    Task<College?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<College?> GetByCodeAsync(string code, CancellationToken cancellationToken = default);
    Task<IEnumerable<College>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetCollegeNamesByIdsAsync(IEnumerable<Guid> collegeIds, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default);
    Task AddAsync(College college, CancellationToken cancellationToken = default);
    void Update(College college);
    void Delete(College college);
}

