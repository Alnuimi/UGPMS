using FluentValidation;

namespace Sila.Application.Features.Projects.Deliverables.Commands.EvaluateDeliverable;

public class EvaluateDeliverableCommandValidator : AbstractValidator<EvaluateDeliverableCommand>
{
    public EvaluateDeliverableCommandValidator()
    {
        RuleFor(x => x.DeliverableId)
            .NotEmpty().WithMessage("Deliverable ID is required");

        RuleFor(x => x.EvaluatedByStaffId)
            .NotEmpty().WithMessage("Staff ID is required");

        RuleFor(x => x.Score)
            .InclusiveBetween(0, 100)
            .When(x => x.Score.HasValue)
            .WithMessage("Score must be between 0 and 100");

        RuleFor(x => x.Comments)
            .MaximumLength(2000)
            .WithMessage("Comments must not exceed 2000 characters");
    }
}
