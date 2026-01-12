using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeDiscussion;

public class ChangeDiscussionCommandValidator : AbstractValidator<ChangeDiscussionCommand>
{
    public ChangeDiscussionCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty().WithMessage("Project ID is required.");

        RuleFor(x => x.DiscussionId)
            .NotEmpty().WithMessage("Discussion ID is required.");

        RuleFor(x => x.ChangedBy)
            .NotEmpty().WithMessage("Changed by user ID is required.");

        RuleFor(x => x.Reason)
            .NotEmpty().WithMessage("Reason is required.");

        When(x => x.NewDate.HasValue, () =>
        {
            RuleFor(x => x.NewDate!.Value)
                .Must(date => date > DateTimeOffset.UtcNow)
                .WithMessage("New discussion date must be in the future.");
        });

        When(x => x.NewMemberIds != null && x.NewMemberIds.Any(), () =>
        {
            RuleFor(x => x.NewMemberIds!)
                .Must(members => members.Count >= 2 && members.Count <= 5)
                .WithMessage("Committee must have between 2 and 5 members.");

            RuleFor(x => x.NewMemberIds!)
                .Must((command, members) => !command.NewChairpersonId.HasValue || !members.Contains(command.NewChairpersonId.Value))
                .WithMessage("Chairperson cannot be in the members list.");
        });
    }
}

