using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffById;

internal sealed class GetUniversityStaffByIdQueryHandler : IRequestHandler<GetUniversityStaffByIdQuery, Result<UniversityStaffDto>>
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

    public async Task<Result<UniversityStaffDto>> Handle(GetUniversityStaffByIdQuery request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (staff == null)
        {
            return Result.Failure<UniversityStaffDto>(Error.NotFound(
                "UniversityStaff.NotFound",
                $"University staff with ID {request.Id} not found.",
                $"The specified staff member does not exist in the system."
            ));
        }

        var department = await _departmentRepository.GetByIdAsync(staff.DepartmentId, cancellationToken);

        var dto = new UniversityStaffDto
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

        return Result.Success(dto);
    }
}

