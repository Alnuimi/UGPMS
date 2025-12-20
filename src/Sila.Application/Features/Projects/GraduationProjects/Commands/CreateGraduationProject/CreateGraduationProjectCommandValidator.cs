using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;

public class CreateGraduationProjectCommandValidator : AbstractValidator<CreateGraduationProjectCommand>
{
    public CreateGraduationProjectCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Project title is required")
            .MaximumLength(200).WithMessage("Project title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Project description is required")
            .MaximumLength(2000).WithMessage("Project description must not exceed 2000 characters");

        RuleFor(x => x)
            .Must(x => x.TeamId.HasValue || x.StudentId.HasValue)
            .WithMessage("Either Team ID or Student ID must be provided")
            .WithName("TeamIdOrStudentId");
    }
}

