using Sila.Domain.Identity.Entities;

namespace Sila.Domain.Identity.Repositories;

/// <summary>
/// Repository interface for AuditLog entity
/// </summary>
public interface IAuditLogRepository
{
    Task<AuditLog?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    
    Task<IEnumerable<AuditLog>> GetAllAsync(
        DateTime? fromDate = null,
        DateTime? toDate = null,
        Guid? userId = null,
        string? action = null,
        int? limit = null,
        CancellationToken cancellationToken = default);
    
    Task<IEnumerable<AuditLog>> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
    
    Task<IEnumerable<AuditLog>> GetByTargetAsync(string targetType, Guid targetId, CancellationToken cancellationToken = default);
    
    Task AddAsync(AuditLog auditLog, CancellationToken cancellationToken = default);
}

