using FluentValidation;
using Sila.Domain.Common.ValueObjects;

namespace Sila.Application.Features.Identity.Auth.Commands.Register;

public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty().WithMessage("Username is required")
            .MinimumLength(3).WithMessage("Username must be at least 3 characters")
            .MaximumLength(50).WithMessage("Username must not exceed 50 characters")
            .Matches("^[a-zA-Z0-9_]+$").WithMessage("Username can only contain letters, numbers, and underscores");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MaximumLength(255).WithMessage("Email must not exceed 255 characters");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required")
            .MinimumLength(8).WithMessage("Password must be at least 8 characters long")
            .MaximumLength(100).WithMessage("Password must not exceed 100 characters");

        RuleFor(x => x.ConfirmPassword)
            .NotEmpty().WithMessage("Password confirmation is required")
            .Equal(x => x.Password).WithMessage("Passwords do not match");

        RuleFor(x => x.UserType)
            .NotEmpty().WithMessage("User type is required")
            .Must(BeValidUserType).WithMessage("User type must be either 'Student', 'Staff', or 'Admin'");

        RuleFor(x => x.VerificationMethod)
            .NotEmpty().WithMessage("Verification method is required")
            .Must(BeValidVerificationMethod).WithMessage("Verification method must be either 'Email' or 'WhatsApp'");

        RuleFor(x => x.PhoneNumber)
            .Must((command, phoneNumber) => 
                command.VerificationMethod?.ToLowerInvariant() != "whatsapp" || 
                !string.IsNullOrWhiteSpace(phoneNumber))
            .WithMessage("Phone number is required when verification method is WhatsApp")
            .MaximumLength(20).WithMessage("Phone number must not exceed 20 characters")
            .When(x => !string.IsNullOrWhiteSpace(x.PhoneNumber));

        // Changed from StudentId to StudentNumber
        RuleFor(x => x.StudentNumber)
            .NotEmpty().WithMessage("Student number is required for Student user type")
            .When(x => x.UserType?.ToLowerInvariant() == "student");

        // Changed from StaffId to StaffNumber
        RuleFor(x => x.StaffNumber)
            .NotEmpty().WithMessage("Staff number is required for Staff user type")
            .When(x => x.UserType?.ToLowerInvariant() == "staff");
    }

    private bool BeValidUserType(string? userType)
    {
        if (string.IsNullOrWhiteSpace(userType))
            return false;

        try
        {
            UserType.FromString(userType);
            return true;
        }
        catch
        {
            return false;
        }
    }

    private bool BeValidVerificationMethod(string? method)
    {
        if (string.IsNullOrWhiteSpace(method))
            return false;

        return method.ToLowerInvariant() is "email" or "whatsapp";
    }
}

