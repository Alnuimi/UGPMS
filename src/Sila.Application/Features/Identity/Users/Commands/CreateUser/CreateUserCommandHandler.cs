using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Notifications.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Identity.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.CreateUser;

internal sealed class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, Result<Guid>>
{
    private readonly IUserRepository _userRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IVerificationService _verificationService;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly ILogger<CreateUserCommandHandler> _logger;
    private readonly IUnitOfWork _unitOfWork;

    public CreateUserCommandHandler(
        IUserRepository userRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository,
        IRoleRepository roleRepository,
        IPasswordHasher passwordHasher,
        IVerificationService verificationService,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        ILogger<CreateUserCommandHandler> logger,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
        _roleRepository = roleRepository;
        _passwordHasher = passwordHasher;
        _verificationService = verificationService;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _logger = logger;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        // Business Logic Validation: Check if username exists
        if (await _userRepository.UsernameExistsAsync(request.Username, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "Users.Create.UsernameExists",
                "Username already exists",
                $"A user with the username '{request.Username}' is already registered."
            ));
        }

        // Business Logic Validation: Check if email exists
        if (await _userRepository.EmailExistsAsync(request.Email, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "Users.Create.EmailExists",
                "Email already exists",
                $"A user with the email '{request.Email}' is already registered."
            ));
        }

        // Parse user type (already validated by FluentValidation)
        var userType = UserType.FromString(request.UserType);
        
        Guid? studentId = null;
        Guid? staffId = null;

        // Find student by student number (same logic as RegisterCommandHandler)
        if (userType == UserType.Student && !string.IsNullOrWhiteSpace(request.StudentNumber))
        {
            var student = await _studentRepository.GetByStudentNumberAsync(request.StudentNumber, cancellationToken);
            if (student == null)
            {
                _logger.LogWarning("Student not found: {StudentNumber}", request.StudentNumber);
                
                return Result.Failure<Guid>(Error.NotFound(
                    "Student.NotFound",
                    $"Student with number '{request.StudentNumber}' not found.",
                    "Please verify the student number. If you believe this is an error, please contact the administration."
                ));
            }

            // Check if student already has a user account
            var existingUser = await _userRepository.GetByStudentIdAsync(student.Id, cancellationToken);
            if (existingUser != null)
            {
                _logger.LogWarning("Student already has a user account: {StudentNumber}", request.StudentNumber);
                
                return Result.Failure<Guid>(Error.Conflict(
                    "Users.Create.StudentHasAccount",
                    "This student already has a user account",
                    $"The student with number '{request.StudentNumber}' already has a registered user account."
                ));
            }

            studentId = student.Id;
        }

        // Find staff by staff number (same logic as RegisterCommandHandler)
        if (userType == UserType.Staff && !string.IsNullOrWhiteSpace(request.StaffNumber))
        {
            var staff = await _staffRepository.GetByStaffNumberAsync(request.StaffNumber, cancellationToken);
            if (staff == null)
            {
                _logger.LogWarning("Staff not found: {StaffNumber}", request.StaffNumber);
                
                return Result.Failure<Guid>(Error.NotFound(
                    "UniversityStaff.NotFound",
                    $"Staff member with number '{request.StaffNumber}' not found.",
                    "Please verify the staff number. If you believe this is an error, please contact the administration."
                ));
            }

            // Check if staff already has a user account
            var existingUser = await _userRepository.GetByStaffIdAsync(staff.Id, cancellationToken);
            if (existingUser != null)
            {
                _logger.LogWarning("Staff already has a user account: {StaffNumber}", request.StaffNumber);
                
                return Result.Failure<Guid>(Error.Conflict(
                    "Users.Create.StaffHasAccount",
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

        // Assign roles from request
        foreach (var roleId in request.RoleIds)
        {
            var role = await _roleRepository.GetByIdAsync(roleId, cancellationToken);
            if (role != null)
            {
                var userRole = UserRole.Create(user.Id, roleId);
                user.AddRole(userRole);
            }
        }

        // تعيين الأدوار تلقائياً حسب نوع المستخدم (نفس منطق RegisterCommandHandler)
        if (userType == UserType.Student)
        {
            // إعطاء دور Student تلقائياً للطالب
            var studentRole = await _roleRepository.GetByNameAsync("Student", cancellationToken);
            if (studentRole != null)
            {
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

        // Assign roles from request (if any specified by admin)
        foreach (var roleId in request.RoleIds)
        {
            var role = await _roleRepository.GetByIdAsync(roleId, cancellationToken);
            if (role != null)
            {
                // Check if role is not already assigned (to avoid duplicates)
                var existingRole = user.UserRoles.FirstOrDefault(ur => ur.RoleId == roleId);
                if (existingRole == null)
                {
                    var userRole = UserRole.Create(user.Id, roleId);
                    user.AddRole(userRole);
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

        // Send pending notifications that were created before user account was created
        // These notifications were created with StaffId/StudentId instead of UserId
        await SendPendingNotificationsAsync(user, cancellationToken);

        return Result.Success(user.Id);
    }

    private async Task SendPendingNotificationsAsync(User user, CancellationToken cancellationToken)
    {
        try
        {
            Guid? entityId = null;
            
            // Determine which entity ID to use for finding pending notifications
            if (user.UserType == UserType.Student && user.StudentId.HasValue)
            {
                entityId = user.StudentId.Value;
            }
            else if (user.UserType == UserType.Staff && user.StaffId.HasValue)
            {
                entityId = user.StaffId.Value;
            }

            if (!entityId.HasValue)
            {
                return; // No entity ID to search for
            }

            // Get notifications that were created with StaffId/StudentId instead of UserId
            var pendingNotifications = await _notificationRepository.GetNotificationsByEntityIdAsync(entityId.Value, cancellationToken);
            
            if (!pendingNotifications.Any())
            {
                return; // No pending notifications
            }

            _logger.LogInformation(
                "Found {Count} pending notifications for user {UserId} (EntityId: {EntityId})",
                pendingNotifications.Count(),
                user.Id,
                entityId.Value);

            // Update notifications to use the new UserId and send them via SignalR
            foreach (var notification in pendingNotifications)
            {
                // Update notification UserId if it's different (it was created with StaffId/StudentId)
                if (notification.UserId != user.Id)
                {
                    // Update the notification's UserId using repository method
                    await _notificationRepository.UpdateNotificationUserIdAsync(notification.Id, user.Id, cancellationToken);
                    
                    _logger.LogInformation(
                        "Updated notification {NotificationId} UserId from {OldUserId} to {NewUserId}",
                        notification.Id,
                        entityId.Value,
                        user.Id);
                    
                    // Send the notification via SignalR with the new UserId
                    var notificationDto = new NotificationDto
                    {
                        Id = notification.Id,
                        UserId = user.Id, // Use the new UserId
                        UserType = notification.UserType.Value,
                        Title = notification.Title,
                        Message = notification.Message,
                        Type = notification.Type.Value,
                        RelatedEntityId = notification.RelatedEntityId,
                        RelatedEntityType = notification.RelatedEntityType,
                        IsRead = notification.IsRead,
                        CreatedDate = notification.CreatedAt
                    };
                    
                    await _notificationService.SendNotificationToUserAsync(user.Id, notificationDto, cancellationToken);
                    
                    _logger.LogInformation(
                        "Sent pending notification {NotificationId} to user {UserId}",
                        notification.Id,
                        user.Id);
                }
            }
            
            // Save changes if any notifications were updated
            if (pendingNotifications.Any(n => n.UserId != user.Id))
            {
                await _unitOfWork.SaveChangesAsync(cancellationToken);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending pending notifications for user {UserId}", user.Id);
            // Don't fail user creation if notification sending fails
        }
    }
}

