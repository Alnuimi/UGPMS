using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Identity.ValueObjects;

namespace Sila.Application.Features.Identity.Auth.Commands.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, RegisterResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IVerificationService _verificationService;
    private readonly IUnitOfWork _unitOfWork;

    public RegisterCommandHandler(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IVerificationService verificationService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _verificationService = verificationService;
        _unitOfWork = unitOfWork;
    }

    public async Task<RegisterResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // Validate passwords match
        if (request.Password != request.ConfirmPassword)
        {
            throw new ArgumentException("Passwords do not match");
        }

        // Validate password strength
        if (request.Password.Length < 8)
        {
            throw new ArgumentException("Password must be at least 8 characters long");
        }

        // Check if username exists
        if (await _userRepository.UsernameExistsAsync(request.Username, cancellationToken))
        {
            throw new InvalidOperationException("Username already exists");
        }

        // Check if email exists
        if (await _userRepository.EmailExistsAsync(request.Email, cancellationToken))
        {
            throw new InvalidOperationException("Email already exists");
        }

        // Validate user type and IDs
        var userType = UserType.FromString(request.UserType);
        if (userType == UserType.Student && !request.StudentId.HasValue)
        {
            throw new ArgumentException("Student ID is required for Student user type");
        }

        if (userType == UserType.Staff && !request.StaffId.HasValue)
        {
            throw new ArgumentException("Staff ID is required for Staff user type");
        }

        // Check if student/staff already has a user account
        if (userType == UserType.Student && request.StudentId.HasValue)
        {
            var existingUser = await _userRepository.GetByStudentIdAsync(request.StudentId.Value, cancellationToken);
            if (existingUser != null)
            {
                throw new InvalidOperationException("This student already has a user account");
            }
        }

        if (userType == UserType.Staff && request.StaffId.HasValue)
        {
            var existingUser = await _userRepository.GetByStaffIdAsync(request.StaffId.Value, cancellationToken);
            if (existingUser != null)
            {
                throw new InvalidOperationException("This staff member already has a user account");
            }
        }

        // Hash password
        var passwordHash = _passwordHasher.HashPassword(request.Password);

        // Parse verification method
        var verificationMethod = VerificationMethod.FromString(request.VerificationMethod);

        // Create user
        var user = new User(
            request.Username,
            request.Email,
            passwordHash,
            userType,
            verificationMethod,
            request.StudentId,
            request.StaffId,
            request.PhoneNumber
        );

        // Generate and set verification token/code
        if (verificationMethod == VerificationMethod.Email)
        {
            var token = _verificationService.GenerateVerificationToken();
            user.SetEmailVerificationToken(token, DateTime.UtcNow.AddHours(24));
            await _verificationService.SendEmailVerificationAsync(request.Email, token);
        }
        else if (verificationMethod == VerificationMethod.WhatsApp && !string.IsNullOrWhiteSpace(request.PhoneNumber))
        {
            var code = _verificationService.GenerateVerificationCode();
            user.SetWhatsAppVerificationCode(code, DateTime.UtcNow.AddMinutes(10));
            await _verificationService.SendWhatsAppVerificationAsync(request.PhoneNumber, code);
        }

        await _userRepository.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return new RegisterResponse
        {
            UserId = user.Id,
            Message = verificationMethod == VerificationMethod.Email
                ? "Registration successful. Please check your email to verify your account."
                : "Registration successful. Please check your WhatsApp for verification code.",
            RequiresVerification = true
        };
    }
}

