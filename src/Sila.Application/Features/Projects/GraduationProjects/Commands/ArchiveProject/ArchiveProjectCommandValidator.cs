using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ArchiveProject;

public class ArchiveProjectCommandValidator : AbstractValidator<ArchiveProjectCommand>
{
    public ArchiveProjectCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.DepartmentHeadStaffId)
            .NotEmpty()
            .WithMessage("Department Head Staff ID is required.");
    }
}

