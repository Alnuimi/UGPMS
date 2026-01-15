namespace Sila.Application.Features.SystemHealth.Dtos;

public class SensitiveActivityDto
{
    public Guid Id { get; init; }
    public string Actor { get; init; } = string.Empty;
    public string Action { get; init; } = string.Empty;
    public string Target { get; init; } = string.Empty;
    public DateTimeOffset Timestamp { get; init; }
    public string Status { get; init; } = "Success";
    public bool IsHighRisk { get; init; }
}

