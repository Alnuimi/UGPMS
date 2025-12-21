using FluentValidation;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;

public class VerifyWhatsAppCommandValidator : AbstractValidator<VerifyWhatsAppCommand>
{
    public VerifyWhatsAppCommandValidator()
    {
        RuleFor(x => x.Code)
            .NotEmpty().WithMessage("Verification code is required")
            .Length(6).WithMessage("Verification code must be 6 digits");

        RuleFor(x => x.UsernameOrEmail)
            .NotEmpty().WithMessage("Username or email is required");
    }
}

