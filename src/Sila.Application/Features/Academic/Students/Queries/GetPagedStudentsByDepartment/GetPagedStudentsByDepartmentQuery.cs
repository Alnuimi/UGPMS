using System;
using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetPagedStudentsByDepartment;

public class GetPagedStudentsByDepartmentQuery : IRequest<Result<PagedStudentsDto>>
{
    public Guid DepartmentId { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public string? SearchTerm { get; set; }
}
