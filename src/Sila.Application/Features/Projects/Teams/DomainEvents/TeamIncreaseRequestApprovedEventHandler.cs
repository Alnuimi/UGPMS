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
/// Handles TeamIncreaseRequestApprovedEvent to notify team members
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class TeamIncreaseRequestApprovedEventHandler 
    : INotificationHandler<TeamIncreaseRequestApprovedEvent>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<TeamIncreaseRequestApprovedEventHandler> _logger;

    public TeamIncreaseRequestApprovedEventHandler(
        ITeamRepository teamRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<TeamIncreaseRequestApprovedEventHandler> logger)
    {
        _teamRepository = teamRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(TeamIncreaseRequestApprovedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamIncreaseRequestApprovedEvent for RequestId: {RequestId}, TeamId: {TeamId}, FinalCapacity: {FinalCapacity}",
            notification.RequestId,
            notification.TeamId,
            notification.FinalCapacity);

        // Get team with members
        var team = await _teamRepository.GetByIdWithDetailsAsync(notification.TeamId, cancellationToken);
        if (team == null)
        {
            _logger.LogWarning("Team with ID {TeamId} not found. Skipping notification.", notification.TeamId);
            return;
        }

        // Notify all team members
        var (title, message) = GetNotificationContent(notification.FinalCapacity);
        var notifiedCount = 0;

        foreach (var member in team.Members)
        {
            var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
            if (memberUser == null)
            {
                _logger.LogWarning("Could not find User for student {StudentId}. Skipping notification.", member.StudentId);
                continue;
            }

            var notificationEntity = Notification.Create(
                memberUser.Id,
                UserType.Student,
                title,
                message,
                NotificationType.TeamIncreaseRequestApproved,
                notification.TeamId,
                "Team"
            );

            await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            // Send real-time notification
            var notificationDto = NotificationHelper.ToDto(notificationEntity);
            await _notificationService.SendNotificationToUserAsync(
                memberUser.Id,
                notificationDto,
                cancellationToken);

            notifiedCount++;
        }

        _logger.LogInformation(
            "Sent {NotifiedCount} approval notifications for team {TeamId}",
            notifiedCount,
            notification.TeamId);
    }

    private static (string title, string message) GetNotificationContent(int finalCapacity)
    {
        return (
            "تمت الموافقة على طلب زيادة سعة الفريق",
            $"تمت الموافقة على طلب زيادة سعة الفريق. السعة الجديدة: {finalCapacity} عضو."
        );
    }
}

