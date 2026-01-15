namespace Sila.Application.Features.SystemHealth.Dtos;

public class SecurityAlertDto
{
    public Guid Id { get; init; }
    public string Type { get; init; } = string.Empty;
    public string Severity { get; init; } = string.Empty;
    public string Message { get; init; } = string.Empty;
    public DateTimeOffset Timestamp { get; init; }
    public string? Details { get; init; }
}

