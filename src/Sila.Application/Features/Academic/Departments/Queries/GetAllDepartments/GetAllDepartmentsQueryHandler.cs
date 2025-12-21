using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.Departments.Queries.GetAllDepartments;

internal sealed class GetAllDepartmentsQueryHandler : IRequestHandler<GetAllDepartmentsQuery, List<DepartmentDto>>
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

    public async Task<List<DepartmentDto>> Handle(GetAllDepartmentsQuery request, CancellationToken cancellationToken)
    {
        var departments = await _departmentRepository.GetAllAsync(cancellationToken);
        var colleges = await _collegeRepository.GetAllAsync(cancellationToken);
        
        return departments.Select(d => new DepartmentDto
        {
            Id = d.Id,
            Name = d.Name,
            Code = d.Code,
            CollegeId = d.CollegeId,
            CollegeName = colleges.FirstOrDefault(c => c.Id == d.CollegeId)?.Name,
            HeadId = d.HeadId,
            HeadName = null, // TODO: Get from UniversityStaff repository if needed
            CreatedAt = d.CreatedAt,
            UpdatedAt = d.UpdatedAt,
            StudentCount = d.Students?.Count ?? 0
        }).ToList();
    }
}

