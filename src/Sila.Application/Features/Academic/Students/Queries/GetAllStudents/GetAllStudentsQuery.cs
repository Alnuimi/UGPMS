using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;

namespace Sila.Application.Features.Academic.Students.Queries.GetAllStudents;

public class GetAllStudentsQuery : IRequest<List<StudentDto>>
{
}

