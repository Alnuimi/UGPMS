namespace Sila.Infrastructure.SystemHealth.Jobs;

public class SystemHealthCollectorOptions
{
    public const string SectionName = "SystemHealthCollector";
    public string JobName { get; set; } = "SystemHealthCollector";

    /// <summary>
    /// Interval in minutes to run the system health collection (default: 1 minute)
    /// </summary>
    public int CheckIntervalMinutes { get; set; } = 1;

    /// <summary>
    /// Number of days to retain system health snapshots (default: 30 days)
    /// </summary>
    public int RetentionDays { get; set; } = 30;
}