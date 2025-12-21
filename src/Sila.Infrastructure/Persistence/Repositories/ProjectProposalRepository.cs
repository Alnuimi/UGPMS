using Microsoft.EntityFrameworkCore;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class ProjectProposalRepository : IProjectProposalRepository
{
    private readonly ApplicationDbContext _context;

    public ProjectProposalRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ProjectProposal?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task<IEnumerable<ProjectProposal>> GetByProposerIdAsync(Guid proposerId, CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .Where(p => p.ProposedBy == proposerId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<ProjectProposal>> GetByStaffIdAsync(Guid staffId, CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .Where(p => p.ProposedByStaff == staffId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<ProjectProposal>> GetGeneralProposalsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .Where(p => p.ProposalType == ProposalType.General && p.Status == ProposalStatus.Active)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<ProjectProposal>> GetTeamSpecificProposalsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .Where(p => p.ProposalType == ProposalType.TeamSpecific)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<ProjectProposal>> GetByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .Where(p => p.AssignedTeamId == teamId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<ProjectProposal>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.ProjectProposals.AnyAsync(p => p.Id == id, cancellationToken);
    }

    public async Task AddAsync(ProjectProposal proposal, CancellationToken cancellationToken = default)
    {
        await _context.ProjectProposals.AddAsync(proposal, cancellationToken);
    }

    public void Update(ProjectProposal proposal)
    {
        _context.ProjectProposals.Update(proposal);
    }

    public void Delete(ProjectProposal proposal)
    {
        _context.ProjectProposals.Remove(proposal);
    }
}

