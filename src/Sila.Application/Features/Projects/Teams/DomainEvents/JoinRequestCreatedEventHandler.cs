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
using Sila.Domain.SharedKernel;
using Sila.Domain.Common;

namespace Sila.Application.Features.Projects.Teams.DomainEvents;

/// <summary>
/// Handles TeamJoinRequestCreatedEvent to send notifications
/// - ByInvitation: Notifies the invited student
/// - ByLink: Notifies team leader/creator about the join request
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class JoinRequestCreatedEventHandler 
    : INotificationHandler<TeamJoinRequestCreatedEvent>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<JoinRequestCreatedEventHandler> _logger;

    public JoinRequestCreatedEventHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<JoinRequestCreatedEventHandler> logger)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(TeamJoinRequestCreatedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamJoinRequestCreatedEvent for TeamId: {TeamId}, StudentId: {StudentId}, RequestType: {RequestType}",
            notification.TeamId,
            notification.StudentId,
            notification.RequestType);

        // Get team with details
        var team = await _teamRepository.GetByIdWithDetailsAsync(notification.TeamId, cancellationToken);
        if (team == null)
        {
            _logger.LogWarning("Team with ID {TeamId} not found. Skipping notification.", notification.TeamId);
            return;
        }

        // Get student info for notification message
        var student = await _studentRepository.GetByIdAsync(notification.StudentId, cancellationToken);
        var studentName = student?.Name ?? "طالب";

        if (notification.RequestType == "ByInvitation")
        {
            // This is an invitation sent TO the student - notify the invited student
            await NotifyInvitedStudentAsync(notification, cancellationToken);
        }
        else // ByLink - student requested to join
        {
            // Notify team leader or creator about the join request
            await NotifyTeamAboutJoinRequestAsync(notification, team, studentName, cancellationToken);
        }

        _logger.LogInformation(
            "Completed handling TeamJoinRequestCreatedEvent for TeamId: {TeamId}",
            notification.TeamId);
    }

    private async Task NotifyInvitedStudentAsync(
        TeamJoinRequestCreatedEvent notification,
        CancellationToken cancellationToken)
    {
        var studentUser = await _userRepository.GetByStudentIdAsync(notification.StudentId, cancellationToken);
        if (studentUser == null)
        {
            _logger.LogWarning("Could not find User for student {StudentId}. Skipping notification.", notification.StudentId);
            return;
        }

        var (title, message) = GetInvitationContent();

        var notificationEntity = Notification.Create(
            studentUser.Id,
            UserType.Student,
            title,
            message,
            NotificationType.TeamInvitation,
            notification.TeamId,
            "Team"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        _logger.LogInformation(
            "Created invitation notification for student {StudentId} (UserId: {UserId})",
            notification.StudentId, studentUser.Id);

        // Send real-time notification
        await _notificationService.SendNotificationToUserAsync(
            studentUser.Id,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task NotifyTeamAboutJoinRequestAsync(
        TeamJoinRequestCreatedEvent notification,
        Domain.Projects.Entities.Team team,
        string studentName,
        CancellationToken cancellationToken)
    {
        var (title, message) = GetJoinRequestContent(studentName);
        var recipientsNotified = 0;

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
                    notification.RequestId,
                    cancellationToken);
                recipientsNotified++;

                _logger.LogInformation(
                    "Created join request notification for leader {LeaderId} (UserId: {UserId})",
                    team.LeaderId.Value, leaderUser.Id);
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
                    notification.RequestId,
                    cancellationToken);
                recipientsNotified++;

                _logger.LogInformation(
                    "Created join request notification for creator {CreatorId} (UserId: {UserId})",
                    team.CreatorId.Value, creatorUser.Id);
            }
        }
        else if (team.Members.Any())
        {
            // Fallback: notify all members
            foreach (var member in team.Members)
            {
                var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (memberUser != null)
                {
                    await CreateAndSendNotificationAsync(
                        memberUser.Id,
                        title,
                        message,
                        notification.RequestId,
                        cancellationToken);
                    recipientsNotified++;
                }
            }

            _logger.LogInformation(
                "Created join request notifications for {Count} team members",
                recipientsNotified);
        }
        else
        {
            _logger.LogWarning(
                "Team {TeamId} has no leader, creator, or members. No notification sent.",
                notification.TeamId);
        }
    }

    private async Task CreateAndSendNotificationAsync(
        Guid userId,
        string title,
        string message,
        Guid relatedEntityId,
        CancellationToken cancellationToken)
    {
        var notificationEntity = Notification.Create(
            userId,
            UserType.Student,
            title,
            message,
            NotificationType.TeamJoinRequest,
            relatedEntityId,
            "TeamJoinRequest"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        // Send real-time notification
        await _notificationService.SendNotificationToUserAsync(
            userId,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);
            
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private static (string title, string message) GetInvitationContent()
    {
        return (
            "📩 دعوة للانضمام إلى فريق",
            "تمت دعوتك للانضمام إلى فريق. يرجى مراجعة الدعوة والرد عليها."
        );
    }

    private static (string title, string message) GetJoinRequestContent(string studentName)
    {
        return (
            "👤 طلب انضمام جديد",
            $"طلب {studentName} الانضمام إلى فريقك. يرجى مراجعة الطلب والرد عليه."
        );
    }
}
