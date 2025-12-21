using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SubmitProposalToDepartmentHead;

public class SubmitProposalToDepartmentHeadCommandValidator : AbstractValidator<SubmitProposalToDepartmentHeadCommand>
{
    public SubmitProposalToDepartmentHeadCommandValidator()
    {
        RuleFor(x => x.ProposalId)
            .NotEmpty()
            .WithMessage("Proposal ID is required.");
    }
}
