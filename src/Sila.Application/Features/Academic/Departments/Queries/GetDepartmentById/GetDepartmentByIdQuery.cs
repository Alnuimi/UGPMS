using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetDepartmentById;

public class GetDepartmentByIdQuery : IRequest<Result<DepartmentDto>>
{
    public Guid Id { get; set; }
}

