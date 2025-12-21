using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveSupervision;

public class ApproveSupervisionCommandValidator : AbstractValidator<ApproveSupervisionCommand>
{
    public ApproveSupervisionCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.SupervisorStaffId)
            .NotEmpty()
            .WithMessage("Supervisor Staff ID is required.");
    }
}
