using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffById;

public class GetUniversityStaffByIdQueryHandler : IRequestHandler<GetUniversityStaffByIdQuery, UniversityStaffDto>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetUniversityStaffByIdQueryHandler(
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository)
    {
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<UniversityStaffDto> Handle(GetUniversityStaffByIdQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (staff == null)
        {
            throw new KeyNotFoundException($"University staff with ID {request.Id} not found.");
        }

        var department = await _departmentRepository.GetByIdAsync(staff.DepartmentId, cancellationToken);

        return new UniversityStaffDto
        {
            Id = staff.Id,
            StaffNumber = staff.StaffNumber,
            Name = staff.Name,
            Email = staff.Email,
            AcademicRank = staff.AcademicRank.Value,
            DepartmentId = staff.DepartmentId,
            DepartmentName = department?.Name,
            CreatedAt = staff.CreatedAt,
            UpdatedAt = staff.UpdatedAt
        };
    }
}

