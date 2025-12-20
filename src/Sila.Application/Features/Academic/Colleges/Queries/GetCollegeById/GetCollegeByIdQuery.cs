using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetCollegeById;

public class GetCollegeByIdQuery : IRequest<Result<CollegeDto>>
{
    public Guid Id { get; set; }
}

