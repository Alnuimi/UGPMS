using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetDepartmentTeamSettings;

internal sealed class GetDepartmentTeamSettingsQueryHandler : IRequestHandler<GetDepartmentTeamSettingsQuery, Result<DepartmentTeamSettingsDto>>
{
    private readonly IDepartmentRepository _departmentRepository;

    public GetDepartmentTeamSettingsQueryHandler(IDepartmentRepository departmentRepository)
    {
        _departmentRepository = departmentRepository;
    }

    public async Task<Result<DepartmentTeamSettingsDto>> Handle(GetDepartmentTeamSettingsQuery request, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(request.DepartmentId, cancellationToken);
        
        if (department == null)
        {
            return Result.Failure<DepartmentTeamSettingsDto>(Error.NotFound(
                "Department.NotFound",
                $"Department with ID {request.DepartmentId} not found.",
                "The specified department does not exist in the system."
            ));
        }

        // Return settings or default (5)
        var settings = department.TeamSettings;
        var dto = new DepartmentTeamSettingsDto
        {
            DefaultMaxMembers = settings?.DefaultMaxMembers ?? 5
        };

        return Result.Success(dto);
    }
}

