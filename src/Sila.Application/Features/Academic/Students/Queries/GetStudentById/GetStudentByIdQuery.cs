using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetStudentById;

public class GetStudentByIdQuery : IRequest<Result<StudentDto>>
{
    public Guid Id { get; set; }
}

