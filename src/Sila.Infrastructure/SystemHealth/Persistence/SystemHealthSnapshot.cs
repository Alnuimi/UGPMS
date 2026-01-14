namespace Sila.Infrastructure.SystemHealth.Persistence;

public sealed class SystemHealthSnapshot
{
    public Guid Id { get; init; }
    public DateTimeOffset CapturedAt { get; init; }

    public int ActiveUsers { get; init; }
    public int DailyOperations { get; init; }
    public int CriticalErrors { get; init; }
    public int AverageResponseTime { get; init; }

    public string Status { get; init; } = string.Empty;
}
