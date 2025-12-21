using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetAllUniversityStaff;

internal sealed class GetAllUniversityStaffQueryHandler : IRequestHandler<GetAllUniversityStaffQuery, List<UniversityStaffDto>>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetAllUniversityStaffQueryHandler(
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository)
    {
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<List<UniversityStaffDto>> Handle(GetAllUniversityStaffQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetAllAsync(cancellationToken);
        var departments = await _departmentRepository.GetAllAsync(cancellationToken);
        
        return staff.Select(s => new UniversityStaffDto
        {
            Id = s.Id,
            StaffNumber = s.StaffNumber,
            Name = s.Name,
            Email = s.Email,
            AcademicRank = s.AcademicRank.Value,
            DepartmentId = s.DepartmentId,
            DepartmentName = departments.FirstOrDefault(d => d.Id == s.DepartmentId)?.Name,
            CreatedAt = s.CreatedAt,
            UpdatedAt = s.UpdatedAt
        }).ToList();
    }
}

