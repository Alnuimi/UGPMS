using MediatR;

namespace Sila.Application.Features.Academic.Students.Commands.DeleteStudent;

public class DeleteStudentCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}

