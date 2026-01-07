using System;
using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetPagedDepartments;

public class GetPagedDepartmentsQuery : IRequest<Result<PagedDepartmentsDto>>
{
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public string? SearchTerm { get; set; }
}
