using Sila.Domain.Projects.Entities;

namespace Sila.Domain.Projects.Repositories;

/// <summary>
/// Repository interface for Team aggregate
/// </summary>
public interface ITeamRepository
{
    Task<Team?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Team?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Team?> GetByJoinLinkAsync(string joinLink, CancellationToken cancellationToken = default);
    Task<Team?> GetByLeaderIdAsync(Guid leaderId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Team>> GetByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Team>> GetByProjectIdAsync(Guid projectId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Team>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> JoinLinkExistsAsync(string joinLink, CancellationToken cancellationToken = default);
    Task<bool> StudentHasTeamAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task AddAsync(Team team, CancellationToken cancellationToken = default);
    void Update(Team team);
    Task AddJoinRequestAsync(TeamJoinRequest joinRequest, CancellationToken cancellationToken = default);
    void Delete(Team team);
}

