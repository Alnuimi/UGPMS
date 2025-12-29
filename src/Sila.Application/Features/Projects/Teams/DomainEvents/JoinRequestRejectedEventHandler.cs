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

namespace Sila.Application.Features.Projects.Teams.DomainEvents;

/// <summary>
/// Handles TeamJoinRequestRejectedEvent to send notifications
/// - ByLink (join request rejected): Notifies the student that their request was rejected
/// - ByInvitation (invitation rejected): Notifies the team that the student rejected
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class JoinRequestRejectedEventHandler 
    : INotificationHandler<TeamJoinRequestRejectedEvent>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<JoinRequestRejectedEventHandler> _logger;

    public JoinRequestRejectedEventHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<JoinRequestRejectedEventHandler> logger)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(TeamJoinRequestRejectedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamJoinRequestRejectedEvent for TeamId: {TeamId}, StudentId: {StudentId}, RequestType: {RequestType}",
            notification.TeamId,
            notification.StudentId,
            notification.RequestType);

        var team = await _teamRepository.GetByIdWithDetailsAsync(notification.TeamId, cancellationToken);
        if (team == null)
        {
            _logger.LogWarning("Team with ID {TeamId} not found. Skipping notification.", notification.TeamId);
            return;
        }

        var student = await _studentRepository.GetByIdAsync(notification.StudentId, cancellationToken);
        var studentName = student?.Name ?? "طالب";

        if (notification.RequestType == "ByLink")
        {
            // Student's join request was rejected by team - notify the student
            await NotifyStudentAboutRejectionAsync(notification, cancellationToken);
        }
        else // ByInvitation - student rejected the invitation
        {
            // Student rejected team's invitation - notify the team
            await NotifyTeamAboutRejectionAsync(notification, team, studentName, cancellationToken);
        }

        _logger.LogInformation(
            "Completed handling TeamJoinRequestRejectedEvent for TeamId: {TeamId}",
            notification.TeamId);
    }

    private async Task NotifyStudentAboutRejectionAsync(
        TeamJoinRequestRejectedEvent notification,
        CancellationToken cancellationToken)
    {
        var studentUser = await _userRepository.GetByStudentIdAsync(notification.StudentId, cancellationToken);
        if (studentUser == null)
        {
            _logger.LogWarning("Could not find User for student {StudentId}. Skipping notification.", notification.StudentId);
            return;
        }

        var message = "تم رفض طلبك للانضمام إلى الفريق.";
        if (!string.IsNullOrEmpty(notification.Message))
        {
            message += $" السبب: {notification.Message}";
        }

        var notificationEntity = Notification.Create(
            studentUser.Id,
            UserType.Student,
            "❌ تم رفض طلب الانضمام",
            message,
            NotificationType.TeamJoinRequestRejected,
            notification.TeamId,
            "Team"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        _logger.LogInformation(
            "Created rejection notification for student {StudentId} (UserId: {UserId})",
            notification.StudentId, studentUser.Id);

        await _notificationService.SendNotificationToUserAsync(
            studentUser.Id,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task NotifyTeamAboutRejectionAsync(
        TeamJoinRequestRejectedEvent notification,
        Domain.Projects.Entities.Team team,
        string studentName,
        CancellationToken cancellationToken)
    {
        var title = "❌ تم رفض الدعوة";
        var message = $"رفض {studentName} دعوتك للانضمام إلى الفريق.";

        // Priority: Leader > Creator > All Members
        if (team.LeaderId.HasValue)
        {
            var leaderUser = await _userRepository.GetByStudentIdAsync(team.LeaderId.Value, cancellationToken);
            if (leaderUser != null)
            {
                await CreateAndSendNotificationAsync(
                    leaderUser.Id,
                    title,
                    message,
                    NotificationType.TeamInvitationRejected,
                    notification.TeamId,
                    cancellationToken);

                _logger.LogInformation(
                    "Created rejection notification for leader (UserId: {UserId})",
                    leaderUser.Id);
            }
        }
        else if (team.CreatorId.HasValue)
        {
            var creatorUser = await _userRepository.GetByStudentIdAsync(team.CreatorId.Value, cancellationToken);
            if (creatorUser != null)
            {
                await CreateAndSendNotificationAsync(
                    creatorUser.Id,
                    title,
                    message,
                    NotificationType.TeamInvitationRejected,
                    notification.TeamId,
                    cancellationToken);

                _logger.LogInformation(
                    "Created rejection notification for creator (UserId: {UserId})",
                    creatorUser.Id);
            }
        }
        else
        {
            // Notify all members
            var notifiedCount = 0;
            foreach (var member in team.Members)
            {
                var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (memberUser != null)
                {
                    await CreateAndSendNotificationAsync(
                        memberUser.Id,
                        title,
                        message,
                        NotificationType.TeamInvitationRejected,
                        notification.TeamId,
                        cancellationToken);
                    notifiedCount++;
                }
            }

            _logger.LogInformation(
                "Created rejection notifications for {Count} team members",
                notifiedCount);
        }
    }

    private async Task CreateAndSendNotificationAsync(
        Guid userId,
        string title,
        string message,
        NotificationType notificationType,
        Guid relatedEntityId,
        CancellationToken cancellationToken)
    {
        var notificationEntity = Notification.Create(
            userId,
            UserType.Student,
            title,
            message,
            notificationType,
            relatedEntityId,
            "Team"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        await _notificationService.SendNotificationToUserAsync(
            userId,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

