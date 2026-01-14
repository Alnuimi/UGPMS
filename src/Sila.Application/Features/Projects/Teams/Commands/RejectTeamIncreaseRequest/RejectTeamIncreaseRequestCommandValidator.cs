using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectTeamIncreaseRequest;

public class RejectTeamIncreaseRequestCommandValidator : AbstractValidator<RejectTeamIncreaseRequestCommand>
{
    public RejectTeamIncreaseRequestCommandValidator()
    {
        RuleFor(x => x.RequestId)
            .NotEmpty().WithMessage("Request ID is required");

        RuleFor(x => x.StaffId)
            .NotEmpty().WithMessage("Staff ID is required");

        RuleFor(x => x.RejectionReason)
            .MaximumLength(500).WithMessage("RejectionReason cannot exceed 500 characters")
            .When(x => !string.IsNullOrWhiteSpace(x.RejectionReason));
    }
}

