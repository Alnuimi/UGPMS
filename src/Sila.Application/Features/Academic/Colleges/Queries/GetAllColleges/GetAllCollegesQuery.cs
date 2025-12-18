using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetAllColleges;

public class GetAllCollegesQuery : IRequest<List<CollegeDto>>
{
}

