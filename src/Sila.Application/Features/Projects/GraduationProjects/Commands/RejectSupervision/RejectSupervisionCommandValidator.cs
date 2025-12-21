using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.RejectSupervision;

public class RejectSupervisionCommandValidator : AbstractValidator<RejectSupervisionCommand>
{
    public RejectSupervisionCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.SupervisorStaffId)
            .NotEmpty()
            .WithMessage("Supervisor Staff ID is required.");
    }
}
