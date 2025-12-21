using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.UpdateProposal;

public class UpdateProposalCommandValidator : AbstractValidator<UpdateProposalCommand>
{
    public UpdateProposalCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Proposal ID is required");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Proposal title is required")
            .MaximumLength(200).WithMessage("Proposal title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Proposal description is required")
            .MaximumLength(2000).WithMessage("Proposal description must not exceed 2000 characters");
    }
}
