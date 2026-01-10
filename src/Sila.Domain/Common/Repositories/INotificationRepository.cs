using Sila.Domain.Common.Entities;

namespace Sila.Domain.Common.Repositories;

/// <summary>
/// Repository interface for Notification entity
/// </summary>
public interface INotificationRepository
{
    Task<Notification?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<Notification>> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Notification>> GetUnreadByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<int> GetUnreadCountByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<IEnumerable<Notification>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(Notification notification, CancellationToken cancellationToken = default);
    void Update(Notification notification);
    void Delete(Notification notification);
    
    /// <summary>
    /// Get notifications that were created with StaffId/StudentId instead of UserId
    /// These are notifications that were created before the user account was created
    /// </summary>
    Task<IEnumerable<Notification>> GetNotificationsByEntityIdAsync(Guid entityId, CancellationToken cancellationToken = default);
    
    /// <summary>
    /// Update notification UserId (for notifications created with StaffId/StudentId)
    /// </summary>
    Task UpdateNotificationUserIdAsync(Guid notificationId, Guid newUserId, CancellationToken cancellationToken = default);
}

