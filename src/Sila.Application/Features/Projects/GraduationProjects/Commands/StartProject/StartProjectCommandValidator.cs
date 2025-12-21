using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.StartProject;

public class StartProjectCommandValidator : AbstractValidator<StartProjectCommand>
{
    public StartProjectCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.DepartmentHeadId)
            .NotEmpty()
            .WithMessage("Department Head ID is required.");
    }
}
