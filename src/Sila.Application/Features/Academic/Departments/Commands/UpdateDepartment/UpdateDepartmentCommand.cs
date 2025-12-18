using MediatR;

namespace Sila.Application.Features.Academic.Departments.Commands.UpdateDepartment;

public class UpdateDepartmentCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public Guid? HeadId { get; set; }
}

