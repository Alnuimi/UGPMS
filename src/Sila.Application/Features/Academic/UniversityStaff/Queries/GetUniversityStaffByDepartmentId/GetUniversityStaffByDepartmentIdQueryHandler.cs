using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffByDepartmentId;

internal sealed class GetUniversityStaffByDepartmentIdQueryHandler 
    : IRequestHandler<GetUniversityStaffByDepartmentIdQuery, Result<List<UniversityStaffDto>>>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetUniversityStaffByDepartmentIdQueryHandler(
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository)
    {
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<Result<List<UniversityStaffDto>>> Handle(
        GetUniversityStaffByDepartmentIdQuery request, 
        CancellationToken cancellationToken)
    {
        // Get staff by department ID
        var staff = await _staffRepository.GetByDepartmentIdAsync(request.DepartmentId, cancellationToken);
        
        // Get department name
        var department = await _departmentRepository.GetByIdAsync(request.DepartmentId, cancellationToken);
        var departmentName = department?.Name;

        var result = staff.Select(s => new UniversityStaffDto
        {
            Id = s.Id,
            StaffNumber = s.StaffNumber,
            Name = s.Name,
            Email = s.Email,
            AcademicRank = s.AcademicRank.Value,
            DepartmentId = s.DepartmentId,
            DepartmentName = departmentName,
            CreatedAt = s.CreatedAt,
            UpdatedAt = s.UpdatedAt
        }).ToList();

        return Result.Success(result);
    }
}

