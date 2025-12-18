using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetCollegeById;

public class GetCollegeByIdQuery : IRequest<CollegeDto>
{
    public Guid Id { get; set; }
}

