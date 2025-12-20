using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Commands.CreateStudent;

public class CreateStudentCommand : IRequest<Result<Guid>>
{
    public string StudentNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
}

