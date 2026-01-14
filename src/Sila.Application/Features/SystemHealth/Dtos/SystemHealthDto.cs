namespace Sila.Application.Features.SystemHealth.Dtos;

public class SystemHealthDto
{
    public string Status { get; init; } = default!;
    public int ActiveUsers { get; init; }
    public int DailyOperations { get; init; }
    public int CriticalErrors { get; init; }
    public int ResponseTime { get; init; } // ms
    public DateTimeOffset LastUpdate { get; init; }
}