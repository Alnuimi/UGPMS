using FluentValidation;

namespace Sila.Application.Features.Academic.Departments.Commands.CreateDepartment;

public class CreateDepartmentCommandValidator : AbstractValidator<CreateDepartmentCommand>
{
    public CreateDepartmentCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Department name is required")
            .MaximumLength(200).WithMessage("Department name must not exceed 200 characters");

        RuleFor(x => x.Code)
            .NotEmpty().WithMessage("Department code is required")
            .MaximumLength(50).WithMessage("Department code must not exceed 50 characters")
            .Matches("^[A-Z0-9-]+$").WithMessage("Department code must contain only uppercase letters, numbers, and hyphens");

        RuleFor(x => x.CollegeId)
            .NotEmpty().WithMessage("College ID is required");
    }
}

