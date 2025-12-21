using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;

public class CreateJoinRequestCommandValidator : AbstractValidator<CreateJoinRequestCommand>
{
    public CreateJoinRequestCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x.StudentId)
            .NotEmpty().WithMessage("Student ID is required");

        RuleFor(x => x.JoinLink)
            .NotEmpty().WithMessage("Join link is required");
    }
}
