using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CompleteProject;

public class CompleteProjectCommandValidator : AbstractValidator<CompleteProjectCommand>
{
    public CompleteProjectCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.StudentId)
            .NotEmpty()
            .WithMessage("Student ID is required.");
    }
}

