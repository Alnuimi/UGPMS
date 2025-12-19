using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.UpdateUniversityStaff;

public class UpdateUniversityStaffCommand : IRequest<Result>
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AcademicRank { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
}

