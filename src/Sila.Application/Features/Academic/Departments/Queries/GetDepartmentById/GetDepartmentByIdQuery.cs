using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;

namespace Sila.Application.Features.Academic.Departments.Queries.GetDepartmentById;

public class GetDepartmentByIdQuery : IRequest<DepartmentDto>
{
    public Guid Id { get; set; }
}

