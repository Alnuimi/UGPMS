using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SelectProposal;

public class SelectProposalCommandValidator : AbstractValidator<SelectProposalCommand>
{
    public SelectProposalCommandValidator()
    {
        RuleFor(x => x.ProposalId)
            .NotEmpty()
            .WithMessage("Proposal ID is required.");

        RuleFor(x => x.TeamId)
            .NotEmpty()
            .WithMessage("Team ID is required.");
    }
}
