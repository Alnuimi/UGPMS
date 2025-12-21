using Sila.Domain.Projects.Entities;

namespace Sila.Domain.Projects.Repositories;

/// <summary>
/// Repository interface for GraduationProject aggregate
/// </summary>
public interface IGraduationProjectRepository
{
    Task<GraduationProject?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<GraduationProject?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<GraduationProject>> GetByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task<IEnumerable<GraduationProject>> GetBySupervisorIdAsync(Guid supervisorId, CancellationToken cancellationToken = default);
    Task<IEnumerable<GraduationProject>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetProjectTitlesByIdsAsync(IEnumerable<Guid> projectIds, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(GraduationProject project, CancellationToken cancellationToken = default);
    void Update(GraduationProject project);
    void Delete(GraduationProject project);
}

