using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.InviteMember;

public class InviteMemberCommandValidator : AbstractValidator<InviteMemberCommand>
{
    public InviteMemberCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");

        RuleFor(x => x)
            .Must(x => !string.IsNullOrWhiteSpace(x.StudentNumber) || 
                      !string.IsNullOrWhiteSpace(x.Email) || 
                      !string.IsNullOrWhiteSpace(x.PhoneNumber))
            .WithMessage("At least one of StudentNumber, Email, or PhoneNumber must be provided")
            .WithName("StudentIdentifier");
    }
}
