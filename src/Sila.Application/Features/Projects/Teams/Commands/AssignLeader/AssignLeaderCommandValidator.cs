using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignLeader;

public class AssignLeaderCommandValidator : AbstractValidator<AssignLeaderCommand>
{
    public AssignLeaderCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x.StudentId)
            .NotEmpty().WithMessage("Student ID is required");
    }
}

