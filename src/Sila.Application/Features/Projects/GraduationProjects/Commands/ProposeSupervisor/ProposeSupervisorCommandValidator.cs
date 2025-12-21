using FluentValidation;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeSupervisor;

public class ProposeSupervisorCommandValidator : AbstractValidator<ProposeSupervisorCommand>
{
    public ProposeSupervisorCommandValidator()
    {
        RuleFor(x => x.ProjectId)
            .NotEmpty()
            .WithMessage("Project ID is required.");

        RuleFor(x => x.SupervisorStaffId)
            .NotEmpty()
            .WithMessage("Supervisor Staff ID is required.");
    }
}
