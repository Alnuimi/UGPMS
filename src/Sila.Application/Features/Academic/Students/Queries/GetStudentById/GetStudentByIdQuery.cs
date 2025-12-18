using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;

namespace Sila.Application.Features.Academic.Students.Queries.GetStudentById;

public class GetStudentByIdQuery : IRequest<StudentDto>
{
    public Guid Id { get; set; }
}

