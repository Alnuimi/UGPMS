using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateGeneralProposal;

public class CreateGeneralProposalCommandValidator : AbstractValidator<CreateGeneralProposalCommand>
{
    public CreateGeneralProposalCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Proposal title is required")
            .MaximumLength(200).WithMessage("Proposal title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Proposal description is required")
            .MaximumLength(2000).WithMessage("Proposal description must not exceed 2000 characters");

        RuleFor(x => x.ProposedByStaffId)
            .NotEmpty().WithMessage("Staff ID is required");
    }
}

