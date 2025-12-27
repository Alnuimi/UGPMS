namespace Sila.Application.Features.Identity.Permissions.Dtos;

public class PermissionDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string ArabicName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
}

