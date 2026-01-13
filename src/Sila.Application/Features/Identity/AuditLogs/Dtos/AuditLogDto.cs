namespace Sila.Application.Features.Identity.AuditLogs.Dtos;

public class AuditLogDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string TargetType { get; set; } = string.Empty;
    public Guid? TargetId { get; set; }
    public string TargetName { get; set; } = string.Empty;
    public object? Before { get; set; }
    public object? After { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

