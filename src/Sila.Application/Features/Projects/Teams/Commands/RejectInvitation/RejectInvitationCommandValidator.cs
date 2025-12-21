using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

public class RejectInvitationCommandValidator : AbstractValidator<RejectInvitationCommand>
{
    public RejectInvitationCommandValidator()
    {
        RuleFor(x => x.InvitationId)
            .NotEmpty().WithMessage("Invitation ID is required");

        RuleFor(x => x.StudentId)
            .NotEmpty().WithMessage("Student ID is required");
    }
}
