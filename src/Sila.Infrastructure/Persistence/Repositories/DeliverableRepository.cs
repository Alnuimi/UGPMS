using Microsoft.EntityFrameworkCore;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class DeliverableRepository : IDeliverableRepository
{
    private readonly ApplicationDbContext _context;

    public DeliverableRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Deliverable?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables
            .FirstOrDefaultAsync(d => d.Id == id, cancellationToken);
    }

    public async Task<Deliverable?> GetByIdWithEvaluationsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables
            .Include(d => d.Evaluations)
            .FirstOrDefaultAsync(d => d.Id == id, cancellationToken);
    }

    public async Task<IEnumerable<Deliverable>> GetByProjectIdAsync(Guid projectId, CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables
            .Include(d => d.Evaluations)
            .Where(d => d.ProjectId == projectId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Deliverable>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables
            .Include(d => d.Evaluations)
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables.AnyAsync(d => d.Id == id, cancellationToken);
    }

    public async Task AddAsync(Deliverable deliverable, CancellationToken cancellationToken = default)
    {
        await _context.Deliverables.AddAsync(deliverable, cancellationToken);
    }

    public void Update(Deliverable deliverable)
    {
        _context.Deliverables.Update(deliverable);
    }

    public void Delete(Deliverable deliverable)
    {
        _context.Deliverables.Remove(deliverable);
    }
}

