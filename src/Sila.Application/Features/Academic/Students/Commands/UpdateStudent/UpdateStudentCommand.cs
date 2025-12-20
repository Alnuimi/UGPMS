using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Commands.UpdateStudent;

public class UpdateStudentCommand : IRequest<Result>
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
}

