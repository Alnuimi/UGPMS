using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveTeamIncreaseRequest;

public class ApproveTeamIncreaseRequestCommandValidator : AbstractValidator<ApproveTeamIncreaseRequestCommand>
{
    public ApproveTeamIncreaseRequestCommandValidator()
    {
        RuleFor(x => x.RequestId)
            .NotEmpty().WithMessage("Request ID is required");

        RuleFor(x => x.StaffId)
            .NotEmpty().WithMessage("Staff ID is required");

        RuleFor(x => x.FinalCapacity)
            .GreaterThan(0).WithMessage("FinalCapacity must be greater than 0");
    }
}

