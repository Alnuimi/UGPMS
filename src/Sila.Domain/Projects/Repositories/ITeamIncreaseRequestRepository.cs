using Sila.Domain.Projects.Entities;

namespace Sila.Domain.Projects.Repositories;

/// <summary>
/// Repository interface for TeamIncreaseRequest aggregate
/// </summary>
public interface ITeamIncreaseRequestRepository
{
    Task<TeamIncreaseRequest?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<TeamIncreaseRequest>> GetByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default);
    Task<IEnumerable<TeamIncreaseRequest>> GetPendingByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default);
    Task<IEnumerable<TeamIncreaseRequest>> GetPendingByDepartmentIdAsync(Guid departmentId, CancellationToken cancellationToken = default);
    Task<int> CountTodayByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default);
    void Add(TeamIncreaseRequest request);
    void Update(TeamIncreaseRequest request);
}

