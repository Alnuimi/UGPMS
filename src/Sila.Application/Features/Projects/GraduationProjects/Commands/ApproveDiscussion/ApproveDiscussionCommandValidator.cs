using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveDiscussion;

public class ApproveDiscussionCommandValidator : AbstractValidator<ApproveDiscussionCommand>
{
    public ApproveDiscussionCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty().WithMessage("Project ID is required.");

        RuleFor(x => x.DiscussionId)
            .NotEmpty().WithMessage("Discussion ID is required.");

        RuleFor(x => x.ApprovedBy)
            .NotEmpty().WithMessage("Approved by user ID is required.");
    }
}

