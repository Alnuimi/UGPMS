using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Notifications.Dtos;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Notifications.Commands.SendBatchNotifications;

public class SendBatchNotificationsCommandHandler : IRequestHandler<SendBatchNotificationsCommand>
{
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<SendBatchNotificationsCommandHandler> _logger;

    public SendBatchNotificationsCommandHandler(
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<SendBatchNotificationsCommandHandler> logger)
    {
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(SendBatchNotificationsCommand request, CancellationToken cancellationToken)
    {
        var notificationType = NotificationType.FromString(request.Type);
        var notificationsToSend = new List<NotificationDto>();

        if (request.UserIds == null || !request.UserIds.Any())
        {
            return;
        }

        foreach (var entityId in request.UserIds)
        {
            _logger.LogInformation("Processing entityId: {EntityId}", entityId);
            
            // Try to find user by ID first (if entityId is actually a userId)
            var user = await _userRepository.GetByIdAsync(entityId, cancellationToken);
            if (user != null)
            {
                _logger.LogInformation("Found user by UserId: {UserId}", user.Id);
            }
            
            // If not found, try to find by StudentId
            if (user == null)
            {
                user = await _userRepository.GetByStudentIdAsync(entityId, cancellationToken);
                if (user != null)
                {
                    _logger.LogInformation("Found user by StudentId: {StudentId} -> UserId: {UserId}", entityId, user.Id);
                }
            }
            
            // If still not found, try to find by StaffId
            if (user == null)
            {
                user = await _userRepository.GetByStaffIdAsync(entityId, cancellationToken);
                if (user != null)
                {
                    _logger.LogInformation("Found user by StaffId: {StaffId} -> UserId: {UserId}", entityId, user.Id);
                }
            }
            
            if (user == null)
            {
                _logger.LogWarning("No user found for entityId: {EntityId}", entityId);
                continue;
            }

            var notification = Notification.Create(
                user.Id, // Use the actual User ID
                user.UserType,
                request.Title,
                request.Message,
                notificationType
            );

            await _notificationRepository.AddAsync(notification, cancellationToken);

            notificationsToSend.Add(new NotificationDto
            {
                Id = notification.Id,
                UserId = notification.UserId,
                UserType = notification.UserType.Value,
                Title = notification.Title,
                Message = notification.Message,
                Type = notification.Type.Value,
                IsRead = notification.IsRead,
                CreatedDate = notification.CreatedAt
            });
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Send real-time notifications
        foreach (var notificationDto in notificationsToSend)
        {
            await _notificationService.SendNotificationToUserAsync(notificationDto.UserId, notificationDto, cancellationToken);
        }
    }
}
