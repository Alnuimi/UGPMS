using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffById;

public class GetUniversityStaffByIdQuery : IRequest<UniversityStaffDto>
{
    public Guid Id { get; set; }
}

