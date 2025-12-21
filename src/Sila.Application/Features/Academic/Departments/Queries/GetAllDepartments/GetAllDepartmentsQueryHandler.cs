using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetAllDepartments;

internal sealed class GetAllDepartmentsQueryHandler : IRequestHandler<GetAllDepartmentsQuery, Result<List<DepartmentDto>>>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ICollegeRepository _collegeRepository;

    public GetAllDepartmentsQueryHandler(
        IDepartmentRepository departmentRepository,
        ICollegeRepository collegeRepository)
    {
        _departmentRepository = departmentRepository;
        _collegeRepository = collegeRepository;
    }

    public async Task<Result<List<DepartmentDto>>> Handle(GetAllDepartmentsQuery request, CancellationToken cancellationToken)
    {
        var departments = await _departmentRepository.GetAllAsync(cancellationToken);
        
        // Get all unique college IDs from departments
        var collegeIds = departments
            .Select(d => d.CollegeId)
            .Distinct()
            .ToList();

        // Get college names in a single query
        var collegeNames = collegeIds.Any()
            ? await _collegeRepository.GetCollegeNamesByIdsAsync(collegeIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        var result = departments.Select(d => new DepartmentDto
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
        }).ToList();

        return Result.Success(result);
    }
}

