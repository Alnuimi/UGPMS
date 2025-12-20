using FluentValidation;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;

public class CreateUniversityStaffCommandValidator : AbstractValidator<CreateUniversityStaffCommand>
{
    public CreateUniversityStaffCommandValidator()
    {
        RuleFor(x => x.StaffNumber)
            .NotEmpty().WithMessage("Staff number is required")
            .MaximumLength(50).WithMessage("Staff number must not exceed 50 characters");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Staff name is required")
            .MaximumLength(200).WithMessage("Staff name must not exceed 200 characters");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MaximumLength(200).WithMessage("Email must not exceed 200 characters");

        RuleFor(x => x.AcademicRank)
            .NotEmpty().WithMessage("Academic rank is required")
            .Must(rank => Sila.Domain.Academic.ValueObjects.AcademicRank.IsValid(rank))
            .WithMessage("Invalid academic rank. Valid values are: TeachingAssistant, Lecturer, AssistantProfessor, AssociateProfessor, Professor");

        RuleFor(x => x.DepartmentId)
            .NotEmpty().WithMessage("Department ID is required");
    }
}

