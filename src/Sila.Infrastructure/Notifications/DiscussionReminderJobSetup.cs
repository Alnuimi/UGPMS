using Microsoft.Extensions.Options;
using Quartz;

namespace Sila.Infrastructure.Notifications;

/// <summary>
    /// Configures the DiscussionReminderJob with Quartz scheduler
/// </summary>
internal sealed class DiscussionReminderJobSetup : IConfigureOptions<QuartzOptions>
{
    private readonly DiscussionReminderOptions _options;

    public DiscussionReminderJobSetup(IOptions<DiscussionReminderOptions> options)
    {
        _options = options.Value;
    }

    public void Configure(QuartzOptions quartzOptions)
    {
        const string jobName = nameof(DiscussionReminderJob);

        quartzOptions
            .AddJob<DiscussionReminderJob>(configure => configure.WithIdentity(jobName))
            .AddTrigger(configure =>
                configure
                    .ForJob(jobName)
                    .WithSimpleSchedule(schedule =>
                        schedule
                            .WithIntervalInMinutes(_options.CheckIntervalHours)
                            .RepeatForever())
                    .StartNow());
    }
}

