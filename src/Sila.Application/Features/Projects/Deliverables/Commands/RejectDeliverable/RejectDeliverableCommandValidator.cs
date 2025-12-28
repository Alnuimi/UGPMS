using FluentValidation;

namespace Sila.Application.Features.Projects.Deliverables.Commands.RejectDeliverable;

public class RejectDeliverableCommandValidator : AbstractValidator<RejectDeliverableCommand>
{
    public RejectDeliverableCommandValidator()
    {
        RuleFor(x => x.DeliverableId)
            .NotEmpty().WithMessage("معرف التسليم مطلوب");

        RuleFor(x => x.EvaluatedByStaffId)
            .NotEmpty().WithMessage("معرف المقيّم مطلوب");

        RuleFor(x => x.Comments)
            .NotEmpty().WithMessage("سبب الرفض مطلوب")
            .MaximumLength(2000).WithMessage("الملاحظات يجب ألا تتجاوز 2000 حرف");
    }
}

