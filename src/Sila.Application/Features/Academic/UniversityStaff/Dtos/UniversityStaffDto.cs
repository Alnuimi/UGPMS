namespace Sila.Application.Features.Academic.UniversityStaff.Dtos;

public class UniversityStaffDto
{
    public Guid Id { get; set; }
    public string StaffNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AcademicRank { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public bool IsHead { get; set; }
}

