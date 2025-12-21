using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetAllUniversityStaff;

internal sealed class GetAllUniversityStaffQueryHandler : IRequestHandler<GetAllUniversityStaffQuery, Result<List<UniversityStaffDto>>>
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

    public async Task<Result<List<UniversityStaffDto>>> Handle(GetAllUniversityStaffQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetAllAsync(cancellationToken);
        
        // Get all unique department IDs from staff
        var departmentIds = staff
            .Select(s => s.DepartmentId)
            .Distinct()
            .ToList();

        // Get department names in a single query
        var departmentNames = departmentIds.Any()
            ? await _departmentRepository.GetDepartmentNamesByIdsAsync(departmentIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        var result = staff.Select(s => new UniversityStaffDto
        {
            Id = s.Id,
            StaffNumber = s.StaffNumber,
            Name = s.Name,
            Email = s.Email,
            AcademicRank = s.AcademicRank.Value,
            DepartmentId = s.DepartmentId,
            DepartmentName = departmentNames.TryGetValue(s.DepartmentId, out var departmentName) ? departmentName : null,
            CreatedAt = s.CreatedAt,
            UpdatedAt = s.UpdatedAt
        }).ToList();

        return Result.Success(result);
    }
}

