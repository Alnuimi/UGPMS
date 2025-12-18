using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;

namespace Sila.Application.Features.Academic.Departments.Queries.GetAllDepartments;

public class GetAllDepartmentsQuery : IRequest<List<DepartmentDto>>
{
}

