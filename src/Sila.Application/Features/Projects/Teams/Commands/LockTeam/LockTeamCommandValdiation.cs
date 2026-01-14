using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.LockTeam;

public class LockTeamCommandValdiation : AbstractValidator<LockTeamCommand>
{
    public LockTeamCommandValdiation()
    {
        RuleFor(command => command.TeamId)
            .NotEmpty().WithMessage("TeamId is required");
        
        RuleFor(c =>c.MaxMember)
            .GreaterThanOrEqualTo(1)
            .WithMessage("MaxMember must be greater than or equal to 1.");
    }
}