using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;

public class CreateUniversityStaffCommand : IRequest<Result<Guid>>
{
    public string StaffNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AcademicRank { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
    public bool IsHead { get; set; }
}

