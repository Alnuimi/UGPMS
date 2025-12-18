using Sila.Domain.Projects.Entities;

namespace Sila.Domain.Projects.Repositories;

/// <summary>
/// Repository interface for ProjectProposal aggregate
/// </summary>
public interface IProjectProposalRepository
{
    Task<ProjectProposal?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<ProjectProposal>> GetByProposerIdAsync(Guid proposerId, CancellationToken cancellationToken = default);
    Task<IEnumerable<ProjectProposal>> GetByStaffIdAsync(Guid staffId, CancellationToken cancellationToken = default);
    Task<IEnumerable<ProjectProposal>> GetGeneralProposalsAsync(CancellationToken cancellationToken = default);
    Task<IEnumerable<ProjectProposal>> GetTeamSpecificProposalsAsync(CancellationToken cancellationToken = default);
    Task<IEnumerable<ProjectProposal>> GetByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default);
    Task<IEnumerable<ProjectProposal>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(ProjectProposal proposal, CancellationToken cancellationToken = default);
    void Update(ProjectProposal proposal);
    void Delete(ProjectProposal proposal);
}

