using FluentValidation;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;

public class ChangeProjectStatusCommandValidator : AbstractValidator<ChangeProjectStatusCommand>
{
    public ChangeProjectStatusCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty().WithMessage("Project ID is required");

        RuleFor(x => x.Status)
            .NotEmpty().WithMessage("Status is required")
            .Must(status => ProjectStatus.IsValid(status))
            .WithMessage("Invalid project status. Valid values are: Draft, Submitted, UnderReview, Approved, Rejected, Defended, Completed");
    }
}
