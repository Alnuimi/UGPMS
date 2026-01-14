using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeamIncreaseRequest;

public class CreateTeamIncreaseRequestCommandValidator : AbstractValidator<CreateTeamIncreaseRequestCommand>
{
    public CreateTeamIncreaseRequestCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x.StudentId)
            .NotEmpty().WithMessage("Student ID is required");

        RuleFor(x => x.Reason)
            .NotEmpty().WithMessage("Reason is required")
            .MaximumLength(500).WithMessage("Reason cannot exceed 500 characters");

        RuleFor(x => x.RequestedCapacity)
            .GreaterThan(0).WithMessage("RequestedCapacity must be greater than 0");
    }
}

