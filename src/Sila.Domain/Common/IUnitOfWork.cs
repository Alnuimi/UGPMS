using Sila.Domain.SharedKernel;

namespace Sila.Domain.Common;

/// <summary>
/// Unit of Work pattern interface for managing transactions
/// </summary>
public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    Task BeginTransactionAsync(CancellationToken cancellationToken = default);
    Task CommitTransactionAsync(CancellationToken cancellationToken = default);
    Task RollbackTransactionAsync(CancellationToken cancellationToken = default);
    
    // إضافة methods لتحديث Child Entities
    void UpdateChildEntity<T>(T entity) where T : BaseEntity;
    void AddChildEntity<T>(T entity) where T : BaseEntity;
    void RemoveChildEntity<T>(T entity) where T : BaseEntity;
    
    // Detect changes in tracked entities (useful for value objects)
    void DetectChanges();
}

