using FluentValidation;

namespace Sila.Application.Features.Projects.Deliverables.Commands.ApproveDeliverable;

public class ApproveDeliverableCommandValidator : AbstractValidator<ApproveDeliverableCommand>
{
    public ApproveDeliverableCommandValidator()
    {
        RuleFor(x => x.DeliverableId)
            .NotEmpty().WithMessage("معرف التسليم مطلوب");

        RuleFor(x => x.EvaluatedByStaffId)
            .NotEmpty().WithMessage("معرف المقيّم مطلوب");

        RuleFor(x => x.Score)
            .InclusiveBetween(0, 100)
            .WithMessage("الدرجة يجب أن تكون بين 0 و 100");

        RuleFor(x => x.Comments)
            .MaximumLength(2000)
            .WithMessage("الملاحظات يجب ألا تتجاوز 2000 حرف");
    }
}

