using FluentValidation;

namespace Sila.Application.Features.Projects.Deliverables.Commands.UpdateDeliverable;

public class UpdateDeliverableCommandValidator : AbstractValidator<UpdateDeliverableCommand>
{
    public UpdateDeliverableCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Deliverable ID is required");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Deliverable title is required")
            .MaximumLength(200).WithMessage("Deliverable title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Deliverable description is required")
            .MaximumLength(2000).WithMessage("Deliverable description must not exceed 2000 characters");

        RuleFor(x => x.FileLink)
            .NotEmpty().WithMessage("File link is required")
            .Must(link => Uri.TryCreate(link, UriKind.Absolute, out _))
            .WithMessage("File link must be a valid URL");
    }
}
