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

    public async Task<Deliverable?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables
            .Include(d => d.Evaluations)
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
    
    public async Task<Deliverable?> GetByProjectIdIfNoEvaluationsAsync(Guid projectId, CancellationToken cancellationToken = default)
    {
        return await _context.Deliverables
            .Where(d => d.ProjectId == projectId && !d.Evaluations.Any())
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task AddAsync(Deliverable deliverable, CancellationToken cancellationToken = default)
    {
        await _context.Deliverables.AddAsync(deliverable, cancellationToken);
    }

    public void Update(Deliverable deliverable)
    {
        var entry = _context.Entry(deliverable);
        if (entry.State == EntityState.Detached)
        {
            _context.Deliverables.Attach(deliverable);
        }
        // إذا كان Deliverable متتبعاً بالفعل، EF Core سيكتشف التغييرات تلقائياً
        // لا نحتاج لاستدعاء Update() لأنه سيضع جميع الحقول في Modified حتى لو لم تتغير
    }

    public void Delete(Deliverable deliverable)
    {
        _context.Deliverables.Remove(deliverable);
    }

    // Child Entity operations - DeliverableEvaluation
    public async Task<DeliverableEvaluation?> GetEvaluationByIdAsync(Guid evaluationId, CancellationToken cancellationToken = default)
    {
        return await _context.DeliverableEvaluations
            .FirstOrDefaultAsync(e => e.Id == evaluationId, cancellationToken);
    }

    public async Task AddEvaluationAsync(DeliverableEvaluation evaluation, CancellationToken cancellationToken = default)
    {
        await _context.DeliverableEvaluations.AddAsync(evaluation, cancellationToken);
    }

    public void UpdateEvaluation(DeliverableEvaluation evaluation)
    {
        var entry = _context.Entry(evaluation);
        if (entry.State == EntityState.Detached)
        {
            _context.DeliverableEvaluations.Attach(evaluation);
        }
        entry.State = EntityState.Modified;
    }

    public void RemoveEvaluation(DeliverableEvaluation evaluation)
    {
        _context.DeliverableEvaluations.Remove(evaluation);
    }
}

