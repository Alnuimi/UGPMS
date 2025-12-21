using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetAllUniversityStaff;

public class GetAllUniversityStaffQuery : IRequest<Result<List<UniversityStaffDto>>>
{
}

