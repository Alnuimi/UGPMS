using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.Register;

public class RegisterCommand : IRequest<Result<RegisterResponse>>
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string Password { get; set; } = string.Empty;
    public string ConfirmPassword { get; set; } = string.Empty;
    public string UserType { get; set; } = string.Empty; // "Student" or "Staff"
    public string VerificationMethod { get; set; } = string.Empty; // "Email" or "WhatsApp"
    public string? StudentNumber { get; set; }  // Changed from Guid? StudentId
    public string? StaffNumber { get; set; }     // Changed from Guid? StaffId
}

public class RegisterResponse
{
    public Guid UserId { get; set; }
    public string Message { get; set; } = string.Empty;
    public bool RequiresVerification { get; set; }
}

