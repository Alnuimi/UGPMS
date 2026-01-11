using Sila.Domain.Projects.Entities;

namespace Sila.Domain.Projects.Repositories;

/// <summary>
/// Repository interface for Deliverable entity
/// </summary>
public interface IDeliverableRepository
{
    Task<Deliverable?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Deliverable?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Deliverable?> GetByIdWithEvaluationsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<Deliverable>> GetByProjectIdAsync(Guid projectId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Deliverable>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    
    Task<Deliverable?> GetByProjectIdIfNoEvaluationsAsync(Guid id, CancellationToken cancellationToken = default);
    // Entity operations
    Task AddAsync(Deliverable deliverable, CancellationToken cancellationToken = default);
    void Update(Deliverable deliverable);
    void Delete(Deliverable deliverable);
    
    // Child Entity operations - DeliverableEvaluation
    Task<DeliverableEvaluation?> GetEvaluationByIdAsync(Guid evaluationId, CancellationToken cancellationToken = default);
    Task AddEvaluationAsync(DeliverableEvaluation evaluation, CancellationToken cancellationToken = default);
    void UpdateEvaluation(DeliverableEvaluation evaluation);
    void RemoveEvaluation(DeliverableEvaluation evaluation);
}

