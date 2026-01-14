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
    Task<IEnumerable<GraduationProject>> GetByDepartmentAsync(Guid departmentId, CancellationToken cancellationToken = default);
    Task<Dictionary<Guid, string>> GetProjectTitlesByIdsAsync(IEnumerable<Guid> projectIds, CancellationToken cancellationToken = default);
    Task<GraduationProject?> GetProjectByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    
    // Aggregate Root operations
    Task AddAsync(GraduationProject project, CancellationToken cancellationToken = default);
    void Update(GraduationProject project);
    void Delete(GraduationProject project);
    
    // Child Entity operations - Supervisor
    Task<Supervisor?> GetSupervisorByIdAsync(Guid supervisorId, CancellationToken cancellationToken = default);
    
    Task <(string Title, Guid? SupervisorId)?> GetProjectTitlesWithSupervisorIdByIdAsync(Guid id, CancellationToken cancellationToken = default);
    
    Task AddSupervisorAsync(Supervisor supervisor, CancellationToken cancellationToken = default);
    void UpdateSupervisor(Supervisor supervisor);
    void RemoveSupervisor(Supervisor supervisor);
    
    // Child Entity operations - DiscussionCommittee
    Task<DiscussionCommittee?> GetDiscussionCommitteeByIdAsync(Guid committeeId, CancellationToken cancellationToken = default);
    Task AddDiscussionCommitteeAsync(DiscussionCommittee committee, CancellationToken cancellationToken = default);
    void UpdateDiscussionCommittee(DiscussionCommittee committee);
    void RemoveDiscussionCommittee(DiscussionCommittee committee);
    
    // Discussion Reminders
    /// <summary>
    /// Get discussions that need reminder notifications (approved discussions within specified days)
    /// </summary>
    Task<IEnumerable<(GraduationProject Project, DiscussionCommittee Committee)>> GetDiscussionsNeedingRemindersAsync(
        int daysUntilDiscussion, 
        CancellationToken cancellationToken = default);
}

