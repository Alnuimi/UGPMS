using MediatR;

namespace Sila.Application.Features.Academic.Departments.Commands.DeleteDepartment;

public class DeleteDepartmentCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}

