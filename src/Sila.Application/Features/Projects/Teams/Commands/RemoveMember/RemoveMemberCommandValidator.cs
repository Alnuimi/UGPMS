using FluentValidation;

namespace Sila.Application.Features.Projects.Teams.Commands.RemoveMember;

public class RemoveMemberCommandValidator : AbstractValidator<RemoveMemberCommand>
{
    public RemoveMemberCommandValidator()
    {
        RuleFor(x => x.TeamId)
            .NotEmpty().WithMessage("Team ID is required");
        RuleFor(x => x.MemberId)
            .NotEmpty().WithMessage("Member ID is required");
      
    }
}