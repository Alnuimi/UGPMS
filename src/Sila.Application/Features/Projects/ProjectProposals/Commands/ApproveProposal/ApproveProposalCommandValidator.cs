using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.ApproveProposal;

public class ApproveProposalCommandValidator : AbstractValidator<ApproveProposalCommand>
{
    public ApproveProposalCommandValidator()
    {
        RuleFor(x => x.ProposalId)
            .NotEmpty()
            .WithMessage("Proposal ID is required.");

        RuleFor(x => x.DepartmentHeadId)
            .NotEmpty()
            .WithMessage("Department Head ID is required.");
    }
}
