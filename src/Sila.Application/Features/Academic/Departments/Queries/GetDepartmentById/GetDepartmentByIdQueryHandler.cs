using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.Departments.Queries.GetDepartmentById;

public class GetDepartmentByIdQueryHandler : IRequestHandler<GetDepartmentByIdQuery, DepartmentDto>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ICollegeRepository _collegeRepository;

    public GetDepartmentByIdQueryHandler(
        IDepartmentRepository departmentRepository,
        ICollegeRepository collegeRepository)
    {
        _departmentRepository = departmentRepository;
        _collegeRepository = collegeRepository;
    }

    public async Task<DepartmentDto> Handle(GetDepartmentByIdQuery request, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (department == null)
        {
            throw new KeyNotFoundException($"Department with ID {request.Id} not found.");
        }

        var college = await _collegeRepository.GetByIdAsync(department.CollegeId, cancellationToken);

        return new DepartmentDto
        {
            Id = department.Id,
            Name = department.Name,
            Code = department.Code,
            CollegeId = department.CollegeId,
            CollegeName = college?.Name,
            HeadId = department.HeadId,
            HeadName = null, // TODO: Get from UniversityStaff repository if needed
            CreatedAt = department.CreatedAt,
            UpdatedAt = department.UpdatedAt,
            StudentCount = department.Students?.Count ?? 0
        };
    }
}

