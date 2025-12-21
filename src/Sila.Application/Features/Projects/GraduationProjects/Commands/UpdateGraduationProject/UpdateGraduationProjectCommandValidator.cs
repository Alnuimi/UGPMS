using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.UpdateGraduationProject;

public class UpdateGraduationProjectCommandValidator : AbstractValidator<UpdateGraduationProjectCommand>
{
    public UpdateGraduationProjectCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Project ID is required");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Project title is required")
            .MaximumLength(200).WithMessage("Project title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Project description is required")
            .MaximumLength(2000).WithMessage("Project description must not exceed 2000 characters");
    }
}
