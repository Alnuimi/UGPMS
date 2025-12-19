using FluentValidation;

namespace Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;

public class CreateCollegeCommandValidator : AbstractValidator<CreateCollegeCommand>
{
    public CreateCollegeCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("College name is required")
            .MaximumLength(200).WithMessage("College name must not exceed 200 characters");

        RuleFor(x => x.Code)
            .NotEmpty().WithMessage("College code is required")
            .MaximumLength(50).WithMessage("College code must not exceed 50 characters")
            .Matches("^[A-Z0-9-]+$").WithMessage("College code must contain only uppercase letters, numbers, and hyphens");
    }
}

