using Quartz;
using Sila.Application.Features.SystemHealth;
using Sila.Application.Features.SystemHealth.Abstractions;
using Sila.Infrastructure.Persistence;
using Sila.Infrastructure.SystemHealth.Persistence;

namespace Sila.Infrastructure.SystemHealth.Jobs;

internal sealed class SystemHealthCollectorJob : IJob
{
    private readonly ISystemHealthProvider _provider;
    private readonly ApplicationDbContext _db;

    public SystemHealthCollectorJob(
        ISystemHealthProvider provider,
        ApplicationDbContext db)
    {
        _provider = provider;
        _db = db;
    }

  

    public async Task Execute(IJobExecutionContext context)
    {
        var activeUsers = await _provider.GetActiveUsersAsync();
        var operations  = await _provider.GetDailyOperationsAsync();
        var errors      = await _provider.GetCriticalErrorsAsync();
        var response    = await _provider.GetAverageResponseTimeAsync();

        var status = CalculateStatusServices.CalculateStatus(errors, response);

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

        _db.SystemHealthSnapshots.Add(snapshot);
        await _db.SaveChangesAsync();
    }
}
