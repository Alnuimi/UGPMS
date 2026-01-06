using System;
using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetPagedDepartments;

internal sealed class GetPagedDepartmentsQueryHandler : IRequestHandler<GetPagedDepartmentsQuery, Result<PagedDepartmentsDto>>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ICollegeRepository _collegeRepository;

    public GetPagedDepartmentsQueryHandler(
        IDepartmentRepository departmentRepository,
        ICollegeRepository collegeRepository)
    {
        _departmentRepository = departmentRepository;
        _collegeRepository = collegeRepository;
    }

    public async Task<Result<PagedDepartmentsDto>> Handle(GetPagedDepartmentsQuery request, CancellationToken cancellationToken)
    {
        var departments = await _departmentRepository.GetAllAsync(cancellationToken);
        var totalCount = departments.Count();

        var collegeIds = departments
            .Select(d => d.CollegeId)
            .Distinct()
            .ToList();

         var collegeNames = collegeIds.Any()
            ? await _collegeRepository.GetCollegeNamesByIdsAsync(collegeIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
             var searchTerm = request.SearchTerm.Trim().ToLower();
             departments = departments.Where(d => 
                d.Code.ToLower().Contains(searchTerm)
                || (d.CollegeId != Guid.Empty  && collegeNames.TryGetValue(d.CollegeId, out var collegeName) && collegeName.ToLower().Contains(searchTerm))
                || d.Name.ToLower().Contains(searchTerm)
                || (int.TryParse(searchTerm, out var countStudent) && d.Students.Count == countStudent)

             ).ToList();
        }

        var pagedDepartments = departments
            .OrderByDescending(d => d.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();
        
        var items = pagedDepartments.Select(d =>
        {
            return new DepartmentDto
            {
                 Id = d.Id,
                Name = d.Name,
                Code = d.Code,
                CollegeId = d.CollegeId,
                CollegeName = collegeNames.TryGetValue(d.CollegeId, out var collegeName) ? collegeName : null,
                HeadId = d.HeadId,
                HeadName = null, // TODO: Get from UniversityStaff repository if needed
                CreatedAt = d.CreatedAt,
                UpdatedAt = d.UpdatedAt,
                StudentCount = d.Students?.Count ?? 0
            };
        }).ToList();

        var result = new PagedDepartmentsDto
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize  
        };

        return Result.Success(result);
    }
}
