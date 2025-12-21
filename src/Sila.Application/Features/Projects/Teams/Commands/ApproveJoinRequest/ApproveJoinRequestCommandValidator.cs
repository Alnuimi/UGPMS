using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;

public class ApproveJoinRequestCommandValidator : AbstractValidator<ApproveJoinRequestCommand>
{
    public ApproveJoinRequestCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x.RequestId)
            .NotEmpty().WithMessage("Request ID is required");

        RuleFor(x => x.Message)
            .MaximumLength(500)
            .When(x => !string.IsNullOrWhiteSpace(x.Message))
            .WithMessage("Message must not exceed 500 characters");
    }
}
