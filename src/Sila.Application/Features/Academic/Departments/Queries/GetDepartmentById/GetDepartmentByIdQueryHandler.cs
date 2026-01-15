using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetDepartmentById;

internal sealed class GetDepartmentByIdQueryHandler : IRequestHandler<GetDepartmentByIdQuery, Result<DepartmentDto>>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ICollegeRepository _collegeRepository;
    private readonly IUniversityStaffRepository _universityStaffRepository;

    public GetDepartmentByIdQueryHandler(
        IDepartmentRepository departmentRepository,
        ICollegeRepository collegeRepository,
        IUniversityStaffRepository universityStaffRepository)
    {
        _departmentRepository = departmentRepository;
        _collegeRepository = collegeRepository;
        _universityStaffRepository = universityStaffRepository;
    }

    public async Task<Result<DepartmentDto>> Handle(GetDepartmentByIdQuery request, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (department == null)
        {
            return Result.Failure<DepartmentDto>(Error.NotFound(
                "Department.NotFound",
                $"Department with ID {request.Id} not found.",
                $"The specified department does not exist in the system."
            ));
        }

        // Get college name in a single query
        var collegeNames = await _collegeRepository.GetCollegeNamesByIdsAsync(new[] { department.CollegeId }, cancellationToken);
        var collegeName = collegeNames.TryGetValue(department.CollegeId, out var name) ? name : null;
        string headName = "";
        if (department.HeadId != null && department.HeadId != Guid.Empty)
        {
            var staff = await _universityStaffRepository.GetByIdAsync(department.HeadId.Value, cancellationToken);
            if (staff != null)
            {
                headName = staff.Name;
            }
        }
        var dto = new DepartmentDto
        {
            Id = department.Id,
            Name = department.Name,
            Code = department.Code,
            CollegeId = department.CollegeId,
            CollegeName = collegeName,
            HeadId = department.HeadId,
            HeadName = headName, // TODO: Get from UniversityStaff repository if needed
            CreatedAt = department.CreatedAt,
            UpdatedAt = department.UpdatedAt,
            StudentCount = department.Students?.Count ?? 0
        };

        return Result.Success(dto);
    }
}

