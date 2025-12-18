using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetAllUniversityStaff;

public class GetAllUniversityStaffQuery : IRequest<List<UniversityStaffDto>>
{
}

