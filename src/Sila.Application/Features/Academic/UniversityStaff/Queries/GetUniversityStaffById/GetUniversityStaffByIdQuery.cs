using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffById;

public class GetUniversityStaffByIdQuery : IRequest<Result<UniversityStaffDto>>
{
    public Guid Id { get; set; }
}

