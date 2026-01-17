using System;
using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetPagedUniversityStaffs;

internal sealed class GetPagedUniversityStaffsQueryHandler
    : IRequestHandler<GetPagedUniversityStaffsQuery, Result<PagedUniversityStaffsDto>>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetPagedUniversityStaffsQueryHandler(
        IUniversityStaffRepository staffRepository,
         IDepartmentRepository departmentRepository)
    {
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<Result<PagedUniversityStaffsDto>> Handle(GetPagedUniversityStaffsQuery request, CancellationToken cancellationToken)
    {
        var staffs = await _staffRepository.GetAllAsync(cancellationToken);

        var totalCount = staffs.Count();

        var departmentIds = staffs
            .Select(s => s.DepartmentId)
            .Distinct()
            .ToList();
        
        var departmentNames = departmentIds.Any()
            ? await _departmentRepository.GetDepartmentNamesByIdsAsync(departmentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        
        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var searchTerm = request.SearchTerm.Trim().ToLower();
            staffs = staffs.Where(s => 
                s.Name.ToLower().Contains(searchTerm)
                || s.Email.ToLower().Contains(searchTerm)
                || s.AcademicRank.Value.ToLower().Equals(searchTerm)
                || (s.DepartmentId != Guid.Empty 
                    && departmentNames.TryGetValue(s.DepartmentId, out var deptName) 
                    && deptName.ToLower().Contains(searchTerm))
            ).ToList();
        }

        var pagedStaffs = staffs
            .OrderByDescending(s => s.CreatedAt)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();
        
        var items = pagedStaffs.Select( s => {
            
           return  new UniversityStaffDto
        {
            Id = s.Id,
            StaffNumber = s.StaffNumber,
            Name = s.Name,
            Email = s.Email,
            AcademicRank = s.AcademicRank.Value,
            DepartmentId = s.DepartmentId,
            DepartmentName = departmentNames.TryGetValue(s.DepartmentId, out var departmentName) ? departmentName : null,
            CreatedAt = s.CreatedAt,
            UpdatedAt = s.UpdatedAt,
            IsHead = s.IsHead
            
        };
        }).ToList();

        var result = new PagedUniversityStaffsDto
        {
          Items = items,
          TotalCount = totalCount,
          PageNumber = request.PageNumber,
          PageSize = request.PageSize    
        };

        return Result.Success(result);
    }
}
