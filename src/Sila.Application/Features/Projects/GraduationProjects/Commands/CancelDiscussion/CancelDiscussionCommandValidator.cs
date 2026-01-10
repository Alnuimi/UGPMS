using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CancelDiscussion;

public class CancelDiscussionCommandValidator : AbstractValidator<CancelDiscussionCommand>
{
    public CancelDiscussionCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty().WithMessage("Project ID is required.");

        RuleFor(x => x.DiscussionId)
            .NotEmpty().WithMessage("Discussion ID is required.");

        RuleFor(x => x.CancelledBy)
            .NotEmpty().WithMessage("Cancelled by user ID is required.");

        When(x => !string.IsNullOrWhiteSpace(x.Reason), () =>
        {
            RuleFor(x => x.Reason)
                .MaximumLength(1000).WithMessage("Reason cannot exceed 1000 characters.");
        });
    }
}

