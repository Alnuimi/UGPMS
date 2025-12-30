using System;
using System.Security.Principal;
using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.DomainEvents;

internal sealed class TeamMemberLeavedEventHandler
    : INotificationHandler<TeamMemberLeavedEvent>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<TeamMemberLeavedEventHandler> _logger;

    public TeamMemberLeavedEventHandler(
        ITeamRepository teamRepository,
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<TeamMemberLeavedEventHandler> logger
    )
    {
        _teamRepository = teamRepository;
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;   
    }

    public async Task Handle(TeamMemberLeavedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling TeamMemberLeavedEvent for TeamId: {TeamId}, StudentId: {StudentId}, RequestType: Leaved",
            notification.TeamId,
            notification.StudentId);

        var team = await _teamRepository.GetByIdWithDetailsAsync(notification.TeamId, cancellationToken);
        if (team == null)
        {
            _logger.LogWarning("Team with ID {TeamId} not found. Skipping notification.", notification.TeamId);
            return;
        }

        var student = await _studentRepository.GetByIdAsync(notification.StudentId, cancellationToken);
        var studentName = student?.Name ?? "طالب";
        
        var remainingMembers = team.Members.Where(m => m.StudentId != notification.MemberId).ToList();

         // Determine notification message memeber
        var notificationMessageMember = GetNotificationContent(studentName, "", NotificationTo.Member);
        var notificationMessageSupervision = GetNotificationContent(studentName, "", NotificationTo.Supervision);
        
      
        foreach (var remainingMember in remainingMembers)
        {
             var memberUser = await _userRepository.GetByStudentIdAsync(remainingMember.StudentId, cancellationToken);
            if (memberUser == null)
            {
                _logger.LogWarning("Could not find User for member {Id}. Skipping.", remainingMember.Id);
                continue;
            }
           
            await CreateAndSendNotificationAsync(
                    memberUser.Id,
                    notificationMessageMember,
                    UserType.Student,
                    NotificationType.TeamMemberLeft,
                    team.Id,
                    cancellationToken
            );

       

        }

        if (!team.ProjectId.HasValue)
        {
             _logger.LogWarning("Team {TeamId} projectId {ProjectId} not found for supervisors notification", team.Id, team.ProjectId);
              return;
        }
       
            var project = await _projectRepository.GetProjectTitlesWithSupervisorIdByIdAsync(team.ProjectId.Value, cancellationToken);
                if (project == null)
                {
                    _logger.LogWarning("Team {TeamId} project {ProjectId} not found for supervisors notification", team.Id, team.ProjectId);
                    return;
                }

                if (project.Value.SupervisorId == null)
                {
                    _logger.LogWarning("Team {TeamId} project {ProjectId} has no supervisors. Notification not sent.", team.Id, team.ProjectId);
                    return;
                }
            var supervisor = await _projectRepository.GetSupervisorByIdAsync(project.Value.SupervisorId.Value, cancellationToken);
            if(supervisor == null)
            {
                _logger.LogWarning("Team {TeamId} project {ProjectId} has no supervisors. Notification not sent.", team.Id, team.ProjectId);
                 return;
            }

            var supervisorUser = await _userRepository.GetByStaffIdAsync(supervisor.StaffId, cancellationToken);

            if(supervisorUser == null)
            {
                 _logger.LogWarning("User {TeamId} Supervisor {StaffId} has no user. Notification not sent.", team.Id, supervisor.StaffId);
                 return;
            }
            await CreateAndSendNotificationAsync(
                    supervisorUser.Id,
                    notificationMessageSupervision,
                    UserType.Staff,
                    NotificationType.TeamMemberLeft,
                    team.Id,
                    cancellationToken
            );
       
    }

    private async Task CreateAndSendNotificationAsync(
        Guid userId,
        Message message,
        UserType userType,
        NotificationType notificationType,
        Guid relatedEntityId,
        CancellationToken cancellationToken)
    {
        var notificationEntity = Notification.Create(
            userId,
            userType,
            message.title,
            message.body,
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

        _logger.LogInformation(
                "🚩 Created notification {NotificationId} for {UserType} user {userId}",
                notificationEntity.Id,
                userType,
                userId);
    }

    private static Message GetNotificationContent(
        string? memberName, 
        string? teamName, 
        NotificationTo notificationTo)
    {
        teamName = teamName is not null ? $" فريق {teamName}." : " احد الفرق.";
        return notificationTo switch
        {
            NotificationTo.Member => new(
                "👤➖ مغادرة عضو من الفريق",
                 $"غادر {memberName ?? "عضو"} الفريق"
            ),
            NotificationTo.Supervision => new(
                "👤➖ مغادرة عضو من فريق",
                 $"غادر {memberName ?? "عضو من"} {teamName}"
            ),
            _ => new(
                "👤➖ مغادرة الفريق",
                $"غادر {memberName ?? "عضو من"} {teamName}"
            )
        };
    }

    private enum NotificationTo
    {
        Member,
        Supervision
    }

    private sealed record Message(string title, string body);
}
