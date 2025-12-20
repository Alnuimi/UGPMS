using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.DeleteDepartment;

public class DeleteDepartmentCommand : IRequest<Result>
{
    public Guid Id { get; set; }
}

