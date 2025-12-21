using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetAllStudents;

public class GetAllStudentsQuery : IRequest<Result<List<StudentDto>>>
{
}

