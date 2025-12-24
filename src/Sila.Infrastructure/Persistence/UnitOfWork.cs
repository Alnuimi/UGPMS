using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Infrastructure.Persistence;

internal sealed class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;
    private IDbContextTransaction? _transaction;

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task BeginTransactionAsync(CancellationToken cancellationToken = default)
    {
        _transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
    }

    public async Task CommitTransactionAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction != null)
        {
            await _transaction.CommitAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
    }

    public async Task RollbackTransactionAsync(CancellationToken cancellationToken = default)
    {
        if (_transaction != null)
        {
            await _transaction.RollbackAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
    }

    // إضافة methods لتحديث Child Entities
    public void UpdateChildEntity<T>(T entity) where T : BaseEntity
    {
        var entry = _context.Entry(entity);
        
        // إذا كانت الكيان غير متتبعة، أضفها للـ tracking
        if (entry.State == EntityState.Detached)
        {
            _context.Set<T>().Attach(entity);
        }
        
        // حدد الحالة كـ Modified
        entry.State = EntityState.Modified;
    }

    public void AddChildEntity<T>(T entity) where T : BaseEntity
    {
        _context.Set<T>().Add(entity);
    }

    public void RemoveChildEntity<T>(T entity) where T : BaseEntity
    {
        _context.Set<T>().Remove(entity);
    }

    public void DetectChanges()
    {
        _context.ChangeTracker.DetectChanges();
    }
}

