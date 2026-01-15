using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Quartz;
using Sila.Application.Features.SystemHealth;
using Sila.Application.Features.SystemHealth.Abstractions;
using Sila.Infrastructure.Persistence;
using Sila.Infrastructure.SystemHealth.Persistence;

namespace Sila.Infrastructure.SystemHealth.Jobs;

internal sealed class SystemHealthCollectorJob : IJob
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<SystemHealthCollectorJob> _logger;
    private readonly SystemHealthCollectorOptions _options;

    public SystemHealthCollectorJob(
        IServiceProvider serviceProvider,
        ILogger<SystemHealthCollectorJob> logger,
        IOptions<SystemHealthCollectorOptions> options)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
        _options = options.Value;
    }

    public async Task Execute(IJobExecutionContext context)
    {
        try
        {
            _logger.LogInformation("Starting system health snapshot collection");

            using var scope = _serviceProvider.CreateScope();
            var provider = scope.ServiceProvider.GetRequiredService<ISystemHealthProvider>();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var responseTimeStore = scope.ServiceProvider.GetRequiredService<IResponseTimeStore>();

            // Get store statistics before collecting metrics
            var responseTimeAvg = responseTimeStore.GetAverage();

            _logger.LogInformation(
                "Store state before collection: ResponseTimeAvg={ResponseTimeAvg}ms",
                responseTimeAvg);

            // Collect current system health metrics
            var activeUsers = await provider.GetActiveUsersAsync();
            var operations = await provider.GetDailyOperationsAsync();
            var errors = await provider.GetCriticalErrorsAsync();
            var response = await provider.GetAverageResponseTimeAsync();

            _logger.LogInformation(
                "Collected metrics: ActiveUsers={ActiveUsers}, Operations={Operations}, Errors={Errors}, ResponseTime={ResponseTime}ms",
                activeUsers, operations, errors, response);

            // Check if there's any data to save - skip if no data to avoid unnecessary operations
            var hasData = activeUsers > 0 || response > 0 || operations > 0 || errors > 0;
            
            if (!hasData)
            {
                _logger.LogDebug("⏭️ No data in cache to save. Skipping snapshot creation and cache clearing.");
                return; // Exit early - no need to save empty snapshot or clear cache
            }

            var status = CalculateStatusServices.CalculateStatus(errors, response);

            // Get current snapshot count before cleanup
            var totalSnapshotsBefore = await db.SystemHealthSnapshots.CountAsync(context.CancellationToken);
            _logger.LogInformation("Total snapshots in database before cleanup: {Count}", totalSnapshotsBefore);

            // Clean up old snapshots before adding new one
            var retentionThreshold = DateTime.UtcNow.AddDays(-_options.RetentionDays);
            var oldSnapshots = await db.SystemHealthSnapshots
                .Where(s => s.CapturedAt < retentionThreshold)
                .ToListAsync(context.CancellationToken);

            if (oldSnapshots.Any())
            {
                db.SystemHealthSnapshots.RemoveRange(oldSnapshots);
                _logger.LogInformation("Removed {Count} old snapshots older than {Days} days (threshold: {Threshold})", 
                    oldSnapshots.Count, _options.RetentionDays, retentionThreshold);
            }
            else
            {
                _logger.LogDebug("No old snapshots to remove (threshold: {Threshold})", retentionThreshold);
            }

            // Create and save new snapshot
            var snapshot = new SystemHealthSnapshot
            {
                Id = Guid.NewGuid(),
                CapturedAt = DateTime.UtcNow,
                ActiveUsers = activeUsers,
                DailyOperations = operations,
                CriticalErrors = errors,
                AverageResponseTime = response,
                Status = status
            };

            db.SystemHealthSnapshots.Add(snapshot);
            var savedCount = await db.SaveChangesAsync(context.CancellationToken);

            // Verify the snapshot was saved
            var totalSnapshotsAfter = await db.SystemHealthSnapshots.CountAsync(context.CancellationToken);
            var savedSnapshot = await db.SystemHealthSnapshots
                .FirstOrDefaultAsync(s => s.Id == snapshot.Id, context.CancellationToken);

            if (savedSnapshot != null)
            {
                _logger.LogInformation(
                    "✅ System health snapshot saved successfully: Status={Status}, ActiveUsers={ActiveUsers}, ResponseTime={ResponseTime}ms, SnapshotId={SnapshotId}, TotalSnapshots={TotalCount}",
                    status, activeUsers, response, snapshot.Id, totalSnapshotsAfter);
                
                // Clear response time cache after successful save to prevent duplicate data in next snapshot
                // Active users are now based on RefreshTokens, so no need to clear ActiveUsersStore
                responseTimeStore.Clear();
                _logger.LogInformation("🧹 Cleared response time cache after successful snapshot save. Next snapshot will only contain new data.");
            }
            else
            {
                _logger.LogError(
                    "❌ System health snapshot was NOT saved! SnapshotId={SnapshotId}, SavedChanges={SavedCount}, TotalSnapshots={TotalCount}",
                    snapshot.Id, savedCount, totalSnapshotsAfter);
                // Don't clear cache if save failed - data will be retried in next run
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while collecting system health snapshot");
            throw; // Re-throw to let Quartz handle retry logic
        }
    }
}
