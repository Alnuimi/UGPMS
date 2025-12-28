using FluentValidation;

namespace Sila.Application.Features.Projects.Deliverables.Commands.RequestDeliverableRevision;

public class RequestDeliverableRevisionCommandValidator : AbstractValidator<RequestDeliverableRevisionCommand>
{
    public RequestDeliverableRevisionCommandValidator()
    {
        RuleFor(x => x.DeliverableId)
            .NotEmpty().WithMessage("معرف التسليم مطلوب");

        RuleFor(x => x.EvaluatedByStaffId)
            .NotEmpty().WithMessage("معرف المقيّم مطلوب");

        RuleFor(x => x.Comments)
            .NotEmpty().WithMessage("التعديلات المطلوبة مطلوبة")
            .MaximumLength(2000).WithMessage("الملاحظات يجب ألا تتجاوز 2000 حرف");
    }
}

