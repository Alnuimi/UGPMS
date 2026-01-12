using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ScheduleDiscussion;

public class ScheduleDiscussionCommandValidator : AbstractValidator<ScheduleDiscussionCommand>
{
    public ScheduleDiscussionCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.DiscussionDate)
            .NotEmpty()
            .WithMessage("Discussion date is required.")
            .Must(date => date > DateTimeOffset.UtcNow)
            .WithMessage("Discussion date must be in the future.");

        RuleFor(x => x.ChairpersonId)
            .NotEmpty()
            .WithMessage("Chairperson ID is required.");

        RuleFor(x => x.MemberIds)
            .NotNull()
            .WithMessage("Member IDs are required.")
            .Must(members => members != null && members.Count >= 2 && members.Count <= 5)
            .WithMessage("Committee must have between 2 and 5 members.")
            .Must((command, members) => members == null || !members.Contains(command.ChairpersonId))
            .WithMessage("Chairperson cannot be in the members list.");
    }
}

