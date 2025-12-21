using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetAllColleges;

public class GetAllCollegesQuery : IRequest<Result<List<CollegeDto>>>
{
}

