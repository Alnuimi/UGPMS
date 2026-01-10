using FluentValidation;

namespace Sila.Application.Features.Identity.Auth.Commands.VerificationCode;

public class VerificationCodeRequestCommandValidator : AbstractValidator<VerificationCodeRequestCommand>
{
    public VerificationCodeRequestCommandValidator()
    {
        RuleFor(command => command.Email)
            .NotEmpty().WithMessage("Email cannot be empty")
            .EmailAddress().WithMessage("Email is not valid")
            .MaximumLength(256).WithMessage("Email cannot exceed 256 characters");
    }
}