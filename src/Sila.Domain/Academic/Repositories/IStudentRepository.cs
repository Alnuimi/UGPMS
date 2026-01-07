using Sila.Domain.Academic.Entities;

namespace Sila.Domain.Academic.Repositories;

/// <summary>
/// Repository interface for Student entity
/// </summary>
public interface IStudentRepository
{
    Task<Student?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Student?> GetByStudentNumberAsync(string studentNumber, CancellationToken cancellationToken = default);
    Task<IEnumerable<Student>> GetByDepartmentIdAsync(Guid departmentId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Student>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> StudentNumberExistsAsync(string studentNumber, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetStudentNamesByIdsAsync(IEnumerable<Guid> studentIds, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetStudentNumbersByIdsAsync(IEnumerable<Guid> studentIds, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, Guid>> GetStudentDepartmentIdsByIdsAsync(IEnumerable<Guid> studentIds, CancellationToken cancellationToken = default);
    Task AddAsync(Student student, CancellationToken cancellationToken = default);
    void Update(Student student);
    void Delete(Student student);
}

