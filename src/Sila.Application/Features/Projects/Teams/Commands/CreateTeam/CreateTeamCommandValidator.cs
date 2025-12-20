using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeam;

public class CreateTeamCommandValidator : AbstractValidator<CreateTeamCommand>
{
    public CreateTeamCommandValidator()
    {
        RuleFor(x => x.LeaderId)
            .NotEmpty().WithMessage("Leader ID is required");
    }
}

