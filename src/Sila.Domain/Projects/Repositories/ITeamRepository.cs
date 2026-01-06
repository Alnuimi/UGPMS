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
    Task<IEnumerable<Team>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, Guid>> GetTeamLeadersByIdsAsync(IEnumerable<Guid> teamIds, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> JoinLinkExistsAsync(string joinLink, CancellationToken cancellationToken = default);
    Task<bool> StudentHasTeamAsync(Guid studentId, CancellationToken cancellationToken = default);
    
    // Aggregate Root operations
    Task AddAsync(Team team, CancellationToken cancellationToken = default);
    void Update(Team team);
    void Delete(Team team);
    
    // Child Entity operations - TeamJoinRequest
    Task<TeamJoinRequest?> GetJoinRequestByIdAsync(Guid requestId, CancellationToken cancellationToken = default);
    Task<IEnumerable<TeamJoinRequest>> GetInvitationsByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task AddJoinRequestAsync(TeamJoinRequest joinRequest, CancellationToken cancellationToken = default);
    void UpdateJoinRequest(TeamJoinRequest joinRequest);
    void RemoveJoinRequest(TeamJoinRequest joinRequest);
    
    // Child Entity operations - TeamMember
    Task<TeamMember?> GetMemberByIdAsync(Guid memberId, CancellationToken cancellationToken = default);
    Task AddMemberAsync(TeamMember member, CancellationToken cancellationToken = default);
    void UpdateMember(TeamMember member);
    void RemoveMember(TeamMember member);
}

