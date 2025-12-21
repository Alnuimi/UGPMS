using Sila.Domain.Academic.Entities;

namespace Sila.Domain.Academic.Repositories;

/// <summary>
/// Repository interface for UniversityStaff entity
/// </summary>
public interface IUniversityStaffRepository
{
    Task<UniversityStaff?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<UniversityStaff?> GetByStaffNumberAsync(string staffNumber, CancellationToken cancellationToken = default);
    Task<IEnumerable<UniversityStaff>> GetByDepartmentIdAsync(Guid departmentId, CancellationToken cancellationToken = default);
    Task<IEnumerable<UniversityStaff>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> StaffNumberExistsAsync(string staffNumber, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetStaffNamesByIdsAsync(IEnumerable<Guid> staffIds, CancellationToken cancellationToken = default);
    Task AddAsync(UniversityStaff staff, CancellationToken cancellationToken = default);
    void Update(UniversityStaff staff);
    void Delete(UniversityStaff staff);
}

