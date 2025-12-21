using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetAllDepartments;

public class GetAllDepartmentsQuery : IRequest<Result<List<DepartmentDto>>>
{
}

