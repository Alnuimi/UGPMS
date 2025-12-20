using FluentValidation;
using Sila.Domain.Academic.ValueObjects;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.UpdateUniversityStaff;

public class UpdateUniversityStaffCommandValidator : AbstractValidator<UpdateUniversityStaffCommand>
{
    public UpdateUniversityStaffCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Staff ID is required");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Staff name is required")
            .MaximumLength(200).WithMessage("Staff name must not exceed 200 characters");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MaximumLength(200).WithMessage("Email must not exceed 200 characters");

        RuleFor(x => x.AcademicRank)
            .NotEmpty().WithMessage("Academic rank is required")
            .Must(rank => AcademicRank.IsValid(rank))
            .WithMessage("Invalid academic rank. Valid values are: TeachingAssistant, Lecturer, AssistantProfessor, AssociateProfessor, Professor");

        RuleFor(x => x.DepartmentId)
            .NotEmpty().WithMessage("Department ID is required");
    }
}

