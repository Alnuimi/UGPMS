using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.DomainEvents;

/// <summary>
/// Handles TeamIncreaseRequestCreatedEvent to notify department head(s)
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class TeamIncreaseRequestCreatedEventHandler 
    : INotificationHandler<TeamIncreaseRequestCreatedEvent>
{
    private readonly ITeamRepository _teamRepository;
    private readonly ITeamIncreaseRequestRepository _requestRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<TeamIncreaseRequestCreatedEventHandler> _logger;

    public TeamIncreaseRequestCreatedEventHandler(
        ITeamRepository teamRepository,
        ITeamIncreaseRequestRepository requestRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<TeamIncreaseRequestCreatedEventHandler> logger)
    {
        _teamRepository = teamRepository;
        _requestRepository = requestRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(TeamIncreaseRequestCreatedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamIncreaseRequestCreatedEvent for RequestId: {RequestId}, TeamId: {TeamId}, RequestedBy: {RequestedBy}",
            notification.RequestId,
            notification.TeamId,
            notification.RequestedBy);

        // Get team
        var team = await _teamRepository.GetByIdWithDetailsAsync(notification.TeamId, cancellationToken);
        if (team == null)
        {
            _logger.LogWarning("Team with ID {TeamId} not found. Skipping notification.", notification.TeamId);
            return;
        }

        // Get requester info
        var requester = await _studentRepository.GetByIdAsync(notification.RequestedBy, cancellationToken);
        var requesterName = requester?.Name ?? "طالب";

        // Get team's department (via first member)
        var firstMember = team.Members.FirstOrDefault();
        if (firstMember == null)
        {
            _logger.LogWarning("Team {TeamId} has no members. Skipping notification.", notification.TeamId);
            return;
        }

        var student = await _studentRepository.GetByIdAsync(firstMember.StudentId, cancellationToken);
        if (student == null)
        {
            _logger.LogWarning("Student with ID {StudentId} not found. Skipping notification.", firstMember.StudentId);
            return;
        }

        var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
        if (department == null || !department.HeadId.HasValue)
        {
            _logger.LogWarning("Department {DepartmentId} not found or has no head. Skipping notification.", student.DepartmentId);
            return;
        }

        // Get department head user
        var departmentHeadUser = await _userRepository.GetByStaffIdAsync(department.HeadId.Value, cancellationToken);
        if (departmentHeadUser == null)
        {
            _logger.LogWarning("Could not find User for DepartmentHead {StaffId}. Skipping notification.", department.HeadId.Value);
            return;
        }

        // Create notification with link to requests list
        var (title, message) = GetNotificationContent(requesterName, notification.RequestedCapacity);
        var notificationEntity = Notification.Create(
            departmentHeadUser.Id,
            UserType.Staff,
            title,
            message,
            NotificationType.TeamIncreaseRequest,
            notification.RequestId, // Link to the request
            "TeamIncreaseRequest"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Send real-time notification
        var notificationDto = NotificationHelper.ToDto(notificationEntity);
        await _notificationService.SendNotificationToUserAsync(
            departmentHeadUser.Id,
            notificationDto,
            cancellationToken);

        _logger.LogInformation(
            "Created and sent team increase request notification for department head {StaffId} (UserId: {UserId})",
            department.HeadId.Value,
            departmentHeadUser.Id);
    }

    private static (string title, string message) GetNotificationContent(string requesterName, int requestedCapacity)
    {
        return (
            "طلب زيادة سعة الفريق",
            $"طلب {requesterName} زيادة سعة الفريق إلى {requestedCapacity} عضو. يرجى مراجعة الطلب والرد عليه."
        );
    }
}

