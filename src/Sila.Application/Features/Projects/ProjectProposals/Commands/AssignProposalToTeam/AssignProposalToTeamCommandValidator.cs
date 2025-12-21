using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.AssignProposalToTeam;

public class AssignProposalToTeamCommandValidator : AbstractValidator<AssignProposalToTeamCommand>
{
    public AssignProposalToTeamCommandValidator()
    {
        RuleFor(x => x.ProposalId)
            .NotEmpty().WithMessage("Proposal ID is required");

        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");
    }
}
