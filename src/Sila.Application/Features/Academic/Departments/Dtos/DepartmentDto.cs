namespace Sila.Application.Features.Academic.Departments.Dtos;

public class DepartmentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public Guid CollegeId { get; set; }
    public string? CollegeName { get; set; }
    public Guid? HeadId { get; set; }
    public string? HeadName { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public int StudentCount { get; set; }
}

