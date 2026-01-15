using Microsoft.Extensions.Options;
using Quartz;

namespace Sila.Infrastructure.SystemHealth.Jobs;

internal sealed class SystemHealthCollectorJobSetup :  IConfigureOptions<QuartzOptions>
{
    private readonly SystemHealthCollectorOptions _options;
    public  SystemHealthCollectorJobSetup(IOptions<SystemHealthCollectorOptions> options)
    {
        _options = options.Value;
    }

    public void Configure(QuartzOptions quartzOptions)
    {
        const string jobName = nameof(SystemHealthCollectorJob);

        quartzOptions
            .AddJob<SystemHealthCollectorJob>(configure => configure.WithIdentity(jobName))
            .AddTrigger(t =>
                t.ForJob(jobName)
                    .StartNow()
                    .WithSimpleSchedule(s =>
                        s.WithIntervalInMinutes(_options.CheckIntervalMinutes)
                            .RepeatForever()));
    }
}