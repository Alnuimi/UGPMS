using System;
using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetPagedColleges;

internal sealed class GetPagedCollegesQueryHandler 
    : IRequestHandler<GetPagedCollegesQuery, Result<PagedCollegesDto>>
{

    private readonly ICollegeRepository _collegeRepository;

    public GetPagedCollegesQueryHandler(ICollegeRepository collegeRepository)
    {
        _collegeRepository = collegeRepository;
    }

    public async Task<Result<PagedCollegesDto>> Handle(GetPagedCollegesQuery request, CancellationToken cancellationToken)
    {
        
        var colleges = await _collegeRepository.GetAllAsync(cancellationToken);
        var totalCount = colleges.Count();

        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
             var searchTerm = request.SearchTerm.Trim().ToLower();
             colleges = colleges.Where(c => 
                c.Code.ToLower().Contains(searchTerm)
                || (int.TryParse(searchTerm, out var countDept) && c.Departments.Count() == countDept)
                || c.Name.ToLower().Contains(searchTerm)
                 
             ).ToList();
        }
        
        var pagedColleges = colleges.
            OrderByDescending(p => p.CreatedAt)
            .Skip((request.PageNumber -1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();
        
        var items = pagedColleges.Select(c =>
        {
            return new CollegeDto
            {
                Id = c.Id,
                Name = c.Name,
                Code = c.Code,
                CreatedAt = c.CreatedAt,
                UpdatedAt = c.UpdatedAt,
                DepartmentCount = c.Departments?.Count ?? 0
            };
        }).ToList();

        var result = new PagedCollegesDto
        {
          Items = items,
          TotalCount = totalCount,
          PageNumber = request.PageNumber,
          PageSize = request.PageSize  
        };

        return Result.Success(result);
    }
}
