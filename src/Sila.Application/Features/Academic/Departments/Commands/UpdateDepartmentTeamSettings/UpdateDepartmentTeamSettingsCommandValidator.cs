using FluentValidation;

namespace Sila.Application.Features.Academic.Departments.Commands.UpdateDepartmentTeamSettings;

public class UpdateDepartmentTeamSettingsCommandValidator : AbstractValidator<UpdateDepartmentTeamSettingsCommand>
{
    public UpdateDepartmentTeamSettingsCommandValidator()
    {
        RuleFor(x => x.DepartmentId)
            .NotEmpty().WithMessage("Department ID is required");

        RuleFor(x => x.DefaultMaxMembers)
            .GreaterThanOrEqualTo(1).WithMessage("DefaultMaxMembers must be at least 1");

        RuleFor(x => x.StaffId)
            .NotEmpty().WithMessage("Staff ID is required");
    }
}

