using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;

public class LeaveTeamCommandValidator : AbstractValidator<LeaveTeamCommand>
{
    public LeaveTeamCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x.MemberId)
            .NotEmpty().WithMessage("Member ID is required");
    }
}
