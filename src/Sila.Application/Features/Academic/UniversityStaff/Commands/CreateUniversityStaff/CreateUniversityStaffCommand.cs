using MediatR;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;

public class CreateUniversityStaffCommand : IRequest<Guid>
{
    public string StaffNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AcademicRank { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
}

