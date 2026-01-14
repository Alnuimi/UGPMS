using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.UpdateDepartmentTeamSettings;

internal sealed class UpdateDepartmentTeamSettingsCommandHandler : IRequestHandler<UpdateDepartmentTeamSettingsCommand, Result>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateDepartmentTeamSettingsCommandHandler(
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(UpdateDepartmentTeamSettingsCommand request, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(request.DepartmentId, cancellationToken);
        
        if (department == null)
        {
            return Result.Failure(Error.NotFound(
                "Department.NotFound",
                $"Department with ID {request.DepartmentId} not found.",
                "The specified department does not exist in the system."
            ));
        }

        // Validate user is department head
        if (!department.HeadId.HasValue || department.HeadId.Value != request.StaffId)
        {
            return Result.Failure(Error.Forbidden(
                "DepartmentTeamSettings.Update.NotAuthorized",
                "Only the department head can update team settings.",
                "You must be the department head to update team settings."
            ));
        }

        // Create or update settings
        var settings = DepartmentTeamSettings.Create(request.DefaultMaxMembers);
        department.UpdateTeamSettings(settings);

        _departmentRepository.Update(department);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

