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
/// Handles TeamJoinRequestApprovedEvent to send notifications
/// - ByLink (join request approved): Notifies the student that their request was approved
/// - ByInvitation (invitation accepted): Notifies the team that the student accepted
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class JoinRequestApprovedEventHandler 
    : INotificationHandler<TeamJoinRequestApprovedEvent>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<JoinRequestApprovedEventHandler> _logger;

    public JoinRequestApprovedEventHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<JoinRequestApprovedEventHandler> logger)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(TeamJoinRequestApprovedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamJoinRequestApprovedEvent for TeamId: {TeamId}, StudentId: {StudentId}, RequestType: {RequestType}",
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
            // Student's join request was approved by team - notify the student
            await NotifyStudentAboutApprovalAsync(notification, cancellationToken);
        }
        else // ByInvitation - student accepted the invitation
        {
            // Student accepted team's invitation - notify the team
            await NotifyTeamAboutAcceptanceAsync(notification, team, studentName, cancellationToken);
        }

        _logger.LogInformation(
            "Completed handling TeamJoinRequestApprovedEvent for TeamId: {TeamId}",
            notification.TeamId);
    }

    private async Task NotifyStudentAboutApprovalAsync(
        TeamJoinRequestApprovedEvent notification,
        CancellationToken cancellationToken)
    {
        var studentUser = await _userRepository.GetByStudentIdAsync(notification.StudentId, cancellationToken);
        if (studentUser == null)
        {
            _logger.LogWarning("Could not find User for student {StudentId}. Skipping notification.", notification.StudentId);
            return;
        }

        var notificationEntity = Notification.Create(
            studentUser.Id,
            UserType.Student,
            "✅ تم قبول طلب الانضمام",
            "تم قبول طلبك للانضمام إلى الفريق. مرحباً بك!",
            NotificationType.TeamJoinRequestApproved,
            notification.TeamId,
            "Team"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        _logger.LogInformation(
            "Created approval notification for student {StudentId} (UserId: {UserId})",
            notification.StudentId, studentUser.Id);

        await _notificationService.SendNotificationToUserAsync(
            studentUser.Id,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task NotifyTeamAboutAcceptanceAsync(
        TeamJoinRequestApprovedEvent notification,
        Domain.Projects.Entities.Team team,
        string studentName,
        CancellationToken cancellationToken)
    {
        var title = "✅ تم قبول الدعوة";
        var message = $"قبل {studentName} دعوتك للانضمام إلى الفريق. مرحباً بالعضو الجديد!";

        // Priority: Leader > Creator > All Members (except the new member)
        if (team.LeaderId.HasValue && team.LeaderId.Value != notification.StudentId)
        {
            var leaderUser = await _userRepository.GetByStudentIdAsync(team.LeaderId.Value, cancellationToken);
            if (leaderUser != null)
            {
                await CreateAndSendNotificationAsync(
                    leaderUser.Id,
                    title,
                    message,
                    NotificationType.TeamInvitationAccepted,
                    notification.TeamId,
                    cancellationToken);

                _logger.LogInformation(
                    "Created acceptance notification for leader (UserId: {UserId})",
                    leaderUser.Id);
            }
        }
        else if (team.CreatorId.HasValue && team.CreatorId.Value != notification.StudentId)
        {
            var creatorUser = await _userRepository.GetByStudentIdAsync(team.CreatorId.Value, cancellationToken);
            if (creatorUser != null)
            {
                await CreateAndSendNotificationAsync(
                    creatorUser.Id,
                    title,
                    message,
                    NotificationType.TeamInvitationAccepted,
                    notification.TeamId,
                    cancellationToken);

                _logger.LogInformation(
                    "Created acceptance notification for creator (UserId: {UserId})",
                    creatorUser.Id);
            }
        }
        else
        {
            // Notify all members except the new member
            var notifiedCount = 0;
            foreach (var member in team.Members.Where(m => m.StudentId != notification.StudentId))
            {
                var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (memberUser != null)
                {
                    await CreateAndSendNotificationAsync(
                        memberUser.Id,
                        title,
                        message,
                        NotificationType.TeamInvitationAccepted,
                        notification.TeamId,
                        cancellationToken);
                    notifiedCount++;
                }
            }

            _logger.LogInformation(
                "Created acceptance notifications for {Count} team members",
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

