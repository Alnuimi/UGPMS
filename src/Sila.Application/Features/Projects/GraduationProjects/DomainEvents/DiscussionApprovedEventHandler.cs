using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Notifications.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Projects.GraduationProjects.DomainEvents;

/// <summary>
/// Handles DiscussionApprovedEvent to send notifications to:
/// - Team members (students)
/// - Committee members (staff)
/// - Supervisor
/// - Department head
/// 
/// Note: Error handling is managed by Outbox Pattern (ProcessOutboxMessagesJob)
/// </summary>
internal sealed class DiscussionApprovedEventHandler 
    : INotificationHandler<DiscussionApprovedEvent>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<DiscussionApprovedEventHandler> _logger;

    public DiscussionApprovedEventHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUniversityStaffRepository staffRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IDepartmentRepository departmentRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork,
        ILogger<DiscussionApprovedEventHandler> logger)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _staffRepository = staffRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _departmentRepository = departmentRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task Handle(DiscussionApprovedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling DiscussionApprovedEvent for project {ProjectId}, discussion {DiscussionId}",
            notification.ProjectId,
            notification.DiscussionId);

        // Get project with details
        var project = await _projectRepository.GetByIdWithDetailsAsync(notification.ProjectId, cancellationToken);
        if (project == null)
        {
            _logger.LogWarning("Project {ProjectId} not found for DiscussionApprovedEvent", notification.ProjectId);
            return;
        }

        var committee = project.DiscussionCommittees.FirstOrDefault(c => c.Id == notification.DiscussionId);
        if (committee == null)
        {
            _logger.LogWarning("Discussion committee {DiscussionId} not found for project {ProjectId}", 
                notification.DiscussionId, notification.ProjectId);
            return;
        }

        // Collect all notifications first, then save and send them
        var notificationsToSend = new List<(NotificationDto dto, Guid userId)>();
        
        // Notify team members (students)
        if (project.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
            if (team != null && team.Members != null && team.Members.Any())
            {
                _logger.LogInformation(
                    "Found team {TeamId} with {MemberCount} members for project {ProjectId}",
                    project.TeamId.Value,
                    team.Members.Count(),
                    notification.ProjectId);
                
                foreach (var member in team.Members)
                {
                    var studentUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                    
                    if (studentUser != null)
                    {
                        var notificationEntity = Domain.Common.Entities.Notification.Create(
                            studentUser.Id,
                            Domain.Common.ValueObjects.UserType.Student,
                            "اعتماد موعد المناقشة",
                            $"تم اعتماد موعد مناقشة مشروعك '{project.Title.Value}' في {notification.ScheduledDate:yyyy-MM-dd HH:mm}. يرجى الاستعداد للمناقشة.",
                            Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                            project.Id,
                            "GraduationProject"
                        );
                        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
                        
                        var notificationDto = new NotificationDto
                        {
                            Id = notificationEntity.Id,
                            UserId = notificationEntity.UserId,
                            UserType = notificationEntity.UserType.Value,
                            Title = notificationEntity.Title,
                            Message = notificationEntity.Message,
                            Type = notificationEntity.Type.Value,
                            RelatedEntityId = notificationEntity.RelatedEntityId,
                            RelatedEntityType = notificationEntity.RelatedEntityType,
                            IsRead = notificationEntity.IsRead,
                            CreatedDate = notificationEntity.CreatedAt
                        };
                        notificationsToSend.Add((notificationDto, studentUser.Id));
                        _logger.LogInformation(
                            "Prepared notification for student {StudentId} (UserId: {UserId}, UserType: Student)", 
                            member.StudentId, 
                            studentUser.Id);
                    }
                    else
                    {
                        // Create notification with StudentId as UserId (will be updated when user account is created)
                        var notificationEntity = Domain.Common.Entities.Notification.Create(
                            member.StudentId,
                            Domain.Common.ValueObjects.UserType.Student,
                            "اعتماد موعد المناقشة",
                            $"تم اعتماد موعد مناقشة مشروعك '{project.Title.Value}' في {notification.ScheduledDate:yyyy-MM-dd HH:mm}. يرجى الاستعداد للمناقشة.",
                            Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                            project.Id,
                            "GraduationProject"
                        );
                        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
                        _logger.LogInformation(
                            "Created notification with StudentId {StudentId} as UserId (user account not found yet, will be sent when user is created)", 
                            member.StudentId);
                    }
                }
            }
            else
            {
                _logger.LogWarning(
                    "Team {TeamId} not found or has no members for project {ProjectId}",
                    project.TeamId.Value,
                    notification.ProjectId);
            }
        }
        else
        {
            _logger.LogWarning(
                "Project {ProjectId} has no TeamId, skipping student notifications",
                notification.ProjectId);
        }

        // Notify committee members
        var allCommitteeMembers = new List<Guid> { committee.ChairpersonId };
        allCommitteeMembers.AddRange(committee.MemberIds);

        foreach (var memberId in allCommitteeMembers)
        {
            var staffUser = await _userRepository.GetByStaffIdAsync(memberId, cancellationToken);
            
            if (staffUser != null)
            {
                var notificationEntity = Domain.Common.Entities.Notification.Create(
                    staffUser.Id,
                    Domain.Common.ValueObjects.UserType.Staff,
                    "اعتماد موعد المناقشة",
                    $"تم اعتماد موعد مناقشة مشروع '{project.Title.Value}' في {notification.ScheduledDate:yyyy-MM-dd HH:mm}.",
                    Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                    project.Id,
                    "GraduationProject"
                );
                await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
                
                var notificationDto = new NotificationDto
                {
                    Id = notificationEntity.Id,
                    UserId = notificationEntity.UserId,
                    UserType = notificationEntity.UserType.Value,
                    Title = notificationEntity.Title,
                    Message = notificationEntity.Message,
                    Type = notificationEntity.Type.Value,
                    RelatedEntityId = notificationEntity.RelatedEntityId,
                    RelatedEntityType = notificationEntity.RelatedEntityType,
                    IsRead = notificationEntity.IsRead,
                    CreatedDate = notificationEntity.CreatedAt
                };
                notificationsToSend.Add((notificationDto, staffUser.Id));
                _logger.LogInformation("Prepared notification for committee member {StaffId} (UserId: {UserId})", 
                    memberId, staffUser.Id);
            }
            else
            {
                var notificationEntity = Domain.Common.Entities.Notification.Create(
                    memberId,
                    Domain.Common.ValueObjects.UserType.Staff,
                    "اعتماد موعد المناقشة",
                    $"تم اعتماد موعد مناقشة مشروع '{project.Title.Value}' في {notification.ScheduledDate:yyyy-MM-dd HH:mm}.",
                    Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                    project.Id,
                    "GraduationProject"
                );
                await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
                _logger.LogInformation("Created notification with StaffId {StaffId} as UserId", memberId);
            }
        }

        // Update project status to ScheduledForDiscussion if it's currently InProgress
        // This should be done before sending notifications
        if (project.Status.Value == "InProgress")
        {
            var scheduledForDiscussionStatus = Domain.Projects.ValueObjects.ProjectStatus.ScheduledForDiscussion;
            project.ChangeStatus(scheduledForDiscussionStatus);
            _projectRepository.Update(project);
            _logger.LogInformation(
                "Updated project {ProjectId} status to ScheduledForDiscussion",
                notification.ProjectId);
        }

        // Notify supervisor
        await NotifySupervisorAsync(project, notification.ScheduledDate, notificationsToSend, cancellationToken);

        // Notify department head
        await NotifyDepartmentHeadAsync(project, notification.ScheduledDate, notificationsToSend, cancellationToken);

        // Save all notifications and project status update at once
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        _logger.LogInformation(
            "Saved {NotificationCount} notifications and project status update to database for project {ProjectId}",
            notificationsToSend.Count,
            notification.ProjectId);

        // Now send all notifications via SignalR
        var sentCount = 0;
        var failedCount = 0;
        
        foreach (var (dto, userId) in notificationsToSend)
        {
            try
            {
                await _notificationService.SendNotificationToUserAsync(userId, dto, cancellationToken);
                sentCount++;
                _logger.LogInformation(
                    "Sent real-time notification {NotificationId} to user {UserId} (UserType: {UserType}) via SignalR", 
                    dto.Id, 
                    userId,
                    dto.UserType);
            }
            catch (Exception ex)
            {
                failedCount++;
                _logger.LogError(
                    ex, 
                    "Failed to send real-time notification {NotificationId} to user {UserId} (UserType: {UserType})", 
                    dto.Id, 
                    userId,
                    dto.UserType);
                // Continue sending other notifications even if one fails
            }
        }

        _logger.LogInformation(
            "Completed handling DiscussionApprovedEvent for project {ProjectId}. Sent {SentCount} notifications, {FailedCount} failed out of {TotalCount} total",
            notification.ProjectId,
            sentCount,
            failedCount,
            notificationsToSend.Count);
    }

    private async Task NotifySupervisorAsync(
        GraduationProject project,
        DateTimeOffset discussionDate,
        List<(NotificationDto dto, Guid userId)> notificationsToSend,
        CancellationToken cancellationToken)
    {
        try
        {
            var supervisor = project.Supervisors?.FirstOrDefault();
            if (supervisor == null)
                return;

            var supervisorUser = await _userRepository.GetByStaffIdAsync(supervisor.StaffId, cancellationToken);
            if (supervisorUser == null)
                return;

            var notificationEntity = Domain.Common.Entities.Notification.Create(
                supervisorUser.Id,
                Domain.Common.ValueObjects.UserType.Staff,
                "اعتماد موعد مناقشة المشروع",
                $"تم اعتماد موعد مناقشة مشروع '{project.Title.Value}' الذي تشرف عليه في {discussionDate:yyyy-MM-dd HH:mm}.",
                Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                project.Id,
                "GraduationProject"
            );
            await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
            
            // Save notification first to ensure it's persisted
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            var notificationDto = new NotificationDto
            {
                Id = notificationEntity.Id,
                UserId = notificationEntity.UserId,
                UserType = notificationEntity.UserType.Value,
                Title = notificationEntity.Title,
                Message = notificationEntity.Message,
                Type = notificationEntity.Type.Value,
                RelatedEntityId = notificationEntity.RelatedEntityId,
                RelatedEntityType = notificationEntity.RelatedEntityType,
                IsRead = notificationEntity.IsRead,
                CreatedDate = notificationEntity.CreatedAt
            };
            notificationsToSend.Add((notificationDto, supervisorUser.Id));
            _logger.LogInformation("Prepared notification for supervisor {StaffId} (UserId: {UserId})", 
                supervisor.StaffId, supervisorUser.Id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error notifying supervisor for project {ProjectId}", project.Id);
        }
    }

    private async Task NotifyDepartmentHeadAsync(
        GraduationProject project,
        DateTimeOffset discussionDate,
        List<(NotificationDto dto, Guid userId)> notificationsToSend,
        CancellationToken cancellationToken)
    {
        try
        {
            Guid? departmentId = null;
            
            if (project.TeamId.HasValue)
            {
                var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
                if (team != null)
                {
                    var leaderId = team.LeaderId ?? team.CreatorId;
                    if (leaderId.HasValue)
                    {
                        var student = await _studentRepository.GetByIdAsync(leaderId.Value, cancellationToken);
                        if (student != null)
                        {
                            departmentId = student.DepartmentId;
                        }
                    }
                }
            }

            if (!departmentId.HasValue)
                return;

            var department = await _departmentRepository.GetByIdAsync(departmentId.Value, cancellationToken);
            if (department == null || !department.HeadId.HasValue)
                return;

            var departmentHeadUser = await _userRepository.GetByStaffIdAsync(department.HeadId.Value, cancellationToken);
            if (departmentHeadUser == null)
                return;

            var notificationEntity = Domain.Common.Entities.Notification.Create(
                departmentHeadUser.Id,
                Domain.Common.ValueObjects.UserType.Staff,
                "اعتماد موعد مناقشة جديد",
                $"تم اعتماد موعد مناقشة لمشروع '{project.Title.Value}' في {discussionDate:yyyy-MM-dd HH:mm}.",
                Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                project.Id,
                "GraduationProject"
            );
            await _notificationRepository.AddAsync(notificationEntity, cancellationToken);
            
            // Save notification first to ensure it's persisted
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            var notificationDto = new NotificationDto
            {
                Id = notificationEntity.Id,
                UserId = notificationEntity.UserId,
                UserType = notificationEntity.UserType.Value,
                Title = notificationEntity.Title,
                Message = notificationEntity.Message,
                Type = notificationEntity.Type.Value,
                RelatedEntityId = notificationEntity.RelatedEntityId,
                RelatedEntityType = notificationEntity.RelatedEntityType,
                IsRead = notificationEntity.IsRead,
                CreatedDate = notificationEntity.CreatedAt
            };
            notificationsToSend.Add((notificationDto, departmentHeadUser.Id));
            _logger.LogInformation("Prepared notification for department head {StaffId} (UserId: {UserId})", 
                department.HeadId.Value, departmentHeadUser.Id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error notifying department head for project {ProjectId}", project.Id);
        }
    }
}

