namespace Sila.Infrastructure.SystemHealth.Jobs;

public class SystemHealthCollectorOptions
{
    public const string SectionName = "SystemHealthCollector";
    public string JobName { get; set; } = "SystemHealthCollector";

    /// <summary>
    /// Interval in hours to run the reminder check (default: 24 hours)
    /// </summary>
    public int CheckIntervalMinutes { get; set; } = 24;
}