using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Identity.ValueObjects;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.Auth.Commands.Register;

internal sealed class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result<RegisterResponse>>
{
    private readonly IUserRepository _userRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IVerificationService _verificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<RegisterCommandHandler> _logger;
    public RegisterCommandHandler(
        IUserRepository userRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        IRoleRepository roleRepository,
        IDepartmentRepository departmentRepository,
        IPasswordHasher passwordHasher,
        IVerificationService verificationService,
        IUnitOfWork unitOfWork,
        ILogger<RegisterCommandHandler> logger)
    {
        _userRepository = userRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _roleRepository = roleRepository;
        _departmentRepository = departmentRepository;
        _passwordHasher = passwordHasher;
        _verificationService = verificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<RegisterResponse>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // Business Logic Validation: Check if username exists
        if (await _userRepository.UsernameExistsAsync(request.Username, cancellationToken))
        {
            _logger.LogWarning("Username already exists: {Username}",
                 request.Username);

            return Result.Failure<RegisterResponse>(Error.Conflict(
                "Auth.Register.UsernameExists",
                "Username already exists",
                $"A user with the username '{request.Username}' is already registered."
            ));
        }

        // Business Logic Validation: Check if email exists
        if (await _userRepository.EmailExistsAsync(request.Email, cancellationToken))
        {
            _logger.LogWarning("Email already exists: {Email}",
                 request.Email);
                 
            return Result.Failure<RegisterResponse>(Error.Conflict(
                "Auth.Register.EmailExists",
                "Email already exists",
                $"A user with the email '{request.Email}' is already registered."
            ));
        }

        // Parse user type (already validated by FluentValidation)
        var userType = UserType.FromString(request.UserType);
        
        Guid? studentId = null;
        Guid? staffId = null;

        // Find student by student number
        if (userType == UserType.Student && !string.IsNullOrWhiteSpace(request.StudentNumber))
        {
            var student = await _studentRepository.GetByStudentNumberAsync(request.StudentNumber, cancellationToken);
            if (student == null)
            {
                _logger.LogWarning("Student not found: {StudentNumber}",
                     request.StudentNumber);
                     
                return Result.Failure<RegisterResponse>(Error.NotFound(
                    "Student.NotFound",
                    $"Student with number '{request.StudentNumber}' not found.",
                    "Please verify your student number. If you believe this is an error, please contact the administration."
                ));
            }

            // Check if student already has a user account
            var existingUser = await _userRepository.GetByStudentIdAsync(student.Id, cancellationToken);
            if (existingUser != null)
            {
                _logger.LogWarning("Student already has a user account: {StudentNumber}",
                     request.StudentNumber);
                     
                return Result.Failure<RegisterResponse>(Error.Conflict(
                    "Auth.Register.StudentHasAccount",
                    "This student already has a user account",
                    $"The student with number '{request.StudentNumber}' already has a registered user account."
                ));
            }

            studentId = student.Id;
        }

        // Find staff by staff number
        if (userType == UserType.Staff && !string.IsNullOrWhiteSpace(request.StaffNumber))
        {
            var staff = await _staffRepository.GetByStaffNumberAsync(request.StaffNumber, cancellationToken);
            if (staff == null)
            {
                _logger.LogWarning("Staff not found: {StaffNumber}",
                     request.StaffNumber);
                     
                return Result.Failure<RegisterResponse>(Error.NotFound(
                    "UniversityStaff.NotFound",
                    $"Staff member with number '{request.StaffNumber}' not found.",
                    "Please verify your staff number. If you believe this is an error, please contact the administration."
                ));
            }

            // Check if staff already has a user account
            var existingUser = await _userRepository.GetByStaffIdAsync(staff.Id, cancellationToken);
            if (existingUser != null)
            {
                _logger.LogWarning("Staff already has a user account: {StaffNumber}",
                     request.StaffNumber);
                     
                return Result.Failure<RegisterResponse>(Error.Conflict(
                    "Auth.Register.StaffHasAccount",
                    "This staff member already has a user account",
                    $"The staff member with number '{request.StaffNumber}' already has a registered user account."
                ));
            }

            staffId = staff.Id;
        }

        // Hash password
        var passwordHash = _passwordHasher.HashPassword(request.Password);

        // Parse verification method (already validated by FluentValidation)
        var verificationMethod = VerificationMethod.FromString(request.VerificationMethod);
        _logger.LogError("emaillllllllll: {email}", request.Email);
        // Use factory method instead of constructor
        var user = User.Create(
            request.Username,
            request.Email,
            passwordHash,
            userType,
            verificationMethod,
            studentId,
            staffId,
            request.PhoneNumber
        );

        // تعيين الأدوار تلقائياً حسب نوع المستخدم
        if (userType == UserType.Student)
        {
            // إعطاء دور Student تلقائياً للطالب
            var studentRole = await _roleRepository.GetByNameAsync("Student", cancellationToken);
            if (studentRole != null)
            {
                // _logger.LogInformation("Student role found: {StudentNumber}",
                //      studentRole.Name);
                     
                var userRole = UserRole.Create(user.Id, studentRole.Id);
                user.AddRole(userRole);
            }
        }
        else if (userType == UserType.Staff && staffId.HasValue)
        {
            // إعطاء دور Staff لجميع أعضاء هيئة التدريس
            var staffRole = await _roleRepository.GetByNameAsync("Staff", cancellationToken);
            if (staffRole != null)
            {
                var staffUserRole = UserRole.Create(user.Id, staffRole.Id);
                user.AddRole(staffUserRole);
            }

            // التحقق إذا كان Staff هو رئيس قسم
            var staff = await _staffRepository.GetByIdAsync(staffId.Value, cancellationToken);
            if (staff != null)
            {
                var department = await _departmentRepository.GetByIdAsync(staff.DepartmentId, cancellationToken);
                if (department != null && department.HeadId == staff.Id)
                {
                    // إعطاء دور DepartmentHead تلقائياً لرئيس القسم (بالإضافة إلى دور Staff)
                    var deptHeadRole = await _roleRepository.GetByNameAsync("DepartmentHead", cancellationToken);
                    if (deptHeadRole != null)
                    {
                        var deptHeadUserRole = UserRole.Create(user.Id, deptHeadRole.Id);
                        user.AddRole(deptHeadUserRole);
                    }
                }
            }
        }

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

