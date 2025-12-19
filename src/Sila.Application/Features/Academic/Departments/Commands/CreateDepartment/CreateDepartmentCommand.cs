using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.CreateDepartment;

public class CreateDepartmentCommand : IRequest<Result<Guid>>
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public Guid CollegeId { get; set; }
    public Guid? HeadId { get; set; }
}

