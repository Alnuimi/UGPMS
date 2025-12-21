using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;

public class AssignProjectToTeamCommandValidator : AbstractValidator<AssignProjectToTeamCommand>
{
    public AssignProjectToTeamCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x.ProjectId)
            .NotEmpty().WithMessage("Project ID is required");
    }
}
