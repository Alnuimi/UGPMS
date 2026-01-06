using System;
using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetPagedColleges;

public class GetPagedCollegesQuery : IRequest<Result<PagedCollegesDto>>
{
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public string? SearchTerm { get; set; }
}
