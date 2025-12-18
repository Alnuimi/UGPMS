namespace Sila.Application.Features.Academic.Colleges.Dtos;

public class CollegeDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int DepartmentCount { get; set; }
}

