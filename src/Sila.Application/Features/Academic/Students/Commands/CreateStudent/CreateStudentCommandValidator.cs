using FluentValidation;

namespace Sila.Application.Features.Academic.Students.Commands.CreateStudent;

public class CreateStudentCommandValidator : AbstractValidator<CreateStudentCommand>
{
    public CreateStudentCommandValidator()
    {
        RuleFor(x => x.StudentNumber)
            .NotEmpty().WithMessage("Student number is required")
            .MaximumLength(50).WithMessage("Student number must not exceed 50 characters");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Student name is required")
            .MaximumLength(200).WithMessage("Student name must not exceed 200 characters");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MaximumLength(200).WithMessage("Email must not exceed 200 characters");

        RuleFor(x => x.DepartmentId)
            .NotEmpty().WithMessage("Department ID is required");
    }
}

