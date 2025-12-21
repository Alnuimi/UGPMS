using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Identity.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.Register;

internal sealed class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result<RegisterResponse>>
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

    public async Task<Result<RegisterResponse>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // Business Logic Validation: Check if username exists
        if (await _userRepository.UsernameExistsAsync(request.Username, cancellationToken))
        {
            return Result.Failure<RegisterResponse>(Error.Conflict(
                "Auth.Register.UsernameExists",
                "Username already exists",
                $"A user with the username '{request.Username}' is already registered."
            ));
        }

        // Business Logic Validation: Check if email exists
        if (await _userRepository.EmailExistsAsync(request.Email, cancellationToken))
        {
            return Result.Failure<RegisterResponse>(Error.Conflict(
                "Auth.Register.EmailExists",
                "Email already exists",
                $"A user with the email '{request.Email}' is already registered."
            ));
        }

        // Parse user type (already validated by FluentValidation)
        var userType = UserType.FromString(request.UserType);
        
        // Normalize IDs - if empty string was sent, convert to null
        if (request.StudentId == Guid.Empty)
            request.StudentId = null;
        if (request.StaffId == Guid.Empty)
            request.StaffId = null;

        // Business Logic Validation: Check if student/staff already has a user account
        if (userType == UserType.Student && request.StudentId.HasValue)
        {
            var existingUser = await _userRepository.GetByStudentIdAsync(request.StudentId.Value, cancellationToken);
            if (existingUser != null)
            {
                return Result.Failure<RegisterResponse>(Error.Conflict(
                    "Auth.Register.StudentHasAccount",
                    "This student already has a user account",
                    $"The student with ID {request.StudentId.Value} already has a registered user account."
                ));
            }
        }

        if (userType == UserType.Staff && request.StaffId.HasValue)
        {
            var existingUser = await _userRepository.GetByStaffIdAsync(request.StaffId.Value, cancellationToken);
            if (existingUser != null)
            {
                return Result.Failure<RegisterResponse>(Error.Conflict(
                    "Auth.Register.StaffHasAccount",
                    "This staff member already has a user account",
                    $"The staff member with ID {request.StaffId.Value} already has a registered user account."
                ));
            }
        }

        // Hash password
        var passwordHash = _passwordHasher.HashPassword(request.Password);

        // Parse verification method (already validated by FluentValidation)
        var verificationMethod = VerificationMethod.FromString(request.VerificationMethod);

        // Use factory method instead of constructor
        var user = User.Create(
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

        var response = new RegisterResponse
        {
            UserId = user.Id,
            Message = verificationMethod == VerificationMethod.Email
                ? "Registration successful. Please check your email to verify your account."
                : "Registration successful. Please check your WhatsApp for verification code.",
            RequiresVerification = true
        };

        return Result.Success(response);
    }
}

