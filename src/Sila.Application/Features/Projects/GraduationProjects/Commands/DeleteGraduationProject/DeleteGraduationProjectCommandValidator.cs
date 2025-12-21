using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;

public class DeleteGraduationProjectCommandValidator : AbstractValidator<DeleteGraduationProjectCommand>
{
    public DeleteGraduationProjectCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Project ID is required");
    }
}
