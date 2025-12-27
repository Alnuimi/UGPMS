namespace Sila.Application.Common.Interfaces;

/// <summary>
/// Service for logging audit entries
/// </summary>
public interface IAuditService
{
    /// <summary>
    /// Logs an audit entry
    /// </summary>
    Task LogAsync(
        string action,
        string targetType,
        Guid? targetId,
        string targetName,
        object? before = null,
        object? after = null,
        CancellationToken cancellationToken = default);
}

