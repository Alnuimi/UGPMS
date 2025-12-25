using FluentValidation;

namespace Sila.Application.Features.Projects.Deliverables.Commands.UploadDeliverableFile;

public class UploadDeliverableFileCommandValidator : AbstractValidator<UploadDeliverableFileCommand>
{
    public UploadDeliverableFileCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty().WithMessage("Project ID is required");

        RuleFor(x => x.FileStream)
            .NotNull().WithMessage("File stream is required");

        RuleFor(x => x.FileSize)
            .GreaterThan(0).WithMessage("File size must be greater than 0")
            .LessThanOrEqualTo(524288000) // 500 MB
            .WithMessage("File size must not exceed 500 MB");

        RuleFor(x => x.FileName)
            .NotEmpty().WithMessage("File name is required");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Deliverable title is required")
            .MaximumLength(200).WithMessage("Deliverable title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Deliverable description is required")
            .MaximumLength(2000).WithMessage("Deliverable description must not exceed 2000 characters");

        RuleFor(x => x.Type)
            .NotEmpty().WithMessage("Deliverable type is required")
            .Must(type => new[] { "Report", "Presentation", "Code", "Documentation", "Other" }
                .Contains(type)).WithMessage("Invalid deliverable type. Valid values are: Report, Presentation, Code, Documentation, Other");
    }
}
