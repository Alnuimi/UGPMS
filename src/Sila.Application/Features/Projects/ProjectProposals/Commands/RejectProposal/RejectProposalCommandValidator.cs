using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.RejectProposal;

public class RejectProposalCommandValidator : AbstractValidator<RejectProposalCommand>
{
    public RejectProposalCommandValidator()
    {
        RuleFor(x => x.ProposalId)
            .NotEmpty()
            .WithMessage("Proposal ID is required.");

        RuleFor(x => x.DepartmentHeadId)
            .NotEmpty()
            .WithMessage("Department Head ID is required.");
    }
}
