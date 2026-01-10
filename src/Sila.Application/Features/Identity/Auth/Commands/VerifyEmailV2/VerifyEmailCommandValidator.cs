using FluentValidation;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmailV2;

public class VerifyEmailCommandValidator  : AbstractValidator<VerifyEmailCommand>
{
    public VerifyEmailCommandValidator() {
        RuleFor(v => v.Email)
            .NotEmpty().WithMessage("Email cannot be empty")
            .EmailAddress().WithMessage("Email is not valid")
            .MaximumLength(256).WithMessage("Email cannot exceed 256 characters");
        RuleFor(v => v.Code)
            .NotEmpty().WithMessage("Code cannot be empty")
            .Matches(@"^[0-9]+$").WithMessage("Code must contain digits only.")
            .Length(6).WithMessage("Code  must be exactly 6 digits.");
    }
}