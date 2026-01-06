using System;
using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetPagedStudents;

public class GetPagedStudentsQuery : IRequest<Result<PagedStudentsDto>>
{
    public int PageNumber { get; init; } = 1;
    public int PageSize { get; init; } = 10;
    public string? SearchTerm { get; init; }
    public Guid? DepartmentId { get; set; }
}
