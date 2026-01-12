namespace Sila.Application.Features.Academic.Colleges.Dtos;

public class CollegeDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public int DepartmentCount { get; set; }
}

