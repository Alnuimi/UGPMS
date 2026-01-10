using Microsoft.EntityFrameworkCore;
using Sila.Domain.SharedKernel;

namespace Sila.Infrastructure.Persistence.Repositories;

internal abstract class Repository<T>
    where T : AggregateRoot
{
    protected readonly ApplicationDbContext _context;

    protected Repository(ApplicationDbContext dbContext)
    {
        _context = dbContext;
    }

    public async Task<T?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context
            .Set<T>()
            .FirstOrDefaultAsync(user => user.Id == id, cancellationToken);
    }

    public virtual void Add(T entity)
    {
        _context.Add(entity);
    }
}