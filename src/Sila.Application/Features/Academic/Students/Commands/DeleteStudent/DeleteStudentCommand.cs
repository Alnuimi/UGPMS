using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Commands.DeleteStudent;

public class DeleteStudentCommand : IRequest<Result>
{
    public Guid Id { get; set; }
}

