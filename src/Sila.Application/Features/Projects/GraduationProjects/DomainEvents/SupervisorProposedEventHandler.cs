using System.Xml;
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

namespace Sila.Application.Features.Projects.GraduationProjects.DomainEvents;

internal sealed class SupervisorProposedEventHandler 
    : INotificationHandler<SupervisorProposedEvent>
{
    private readonly IUniversityStaffRepository _universityStaffRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUserRepository _userRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<SupervisorProposedEventHandler> _logger;

    public SupervisorProposedEventHandler(
        IUniversityStaffRepository universityStaffRepository,
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUserRepository userRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<SupervisorProposedEventHandler> logger)
    {
        _universityStaffRepository = universityStaffRepository;
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _userRepository = userRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }
    public async Task Handle(SupervisorProposedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling SupervisorRejectedEvent for project {ProjectId} team {TeamId} by supervisor {SupervisorId}",
            notification.ProjectId,
            notification.TeamId,
            notification.SupervisorStaffId);
        
        // Get project with details
        var project = await _projectRepository.GetByIdWithDetailsAsync(notification.ProjectId, cancellationToken);
        if (project == null)
        {
            _logger.LogWarning("Project {ProjectId} not found. Skipping notification.", notification.ProjectId);
            return;
        }
        
        var team = await _teamRepository.GetByIdWithDetailsAsync(notification.TeamId, cancellationToken);
        if (team == null || team.Members == null || !team.Members.Any())
        {
            _logger.LogWarning("Team {TeamId} not found or has no members. Skipping notification.", project.TeamId.Value);
            return;
        }

        var studentId = team.LeaderId ?? team.CreatorId;
        var teamLeader = await _studentRepository.GetByIdAsync(studentId.Value,cancellationToken);
        
        var supervisorName =  await _universityStaffRepository.GetByIdAsync(notification.SupervisorStaffId, cancellationToken);
        
        
        var (title, message, notificationType) = GetNotificationContent("supervisor", notification.ProjectTitle,
            supervisorName.Name?? "غير محدد",teamLeader?.Name ?? "غير محدد");
        
        
        // Send notification to all team members
        var supervisorUser = await _userRepository.GetByStaffIdAsync(notification.SupervisorStaffId, cancellationToken);
        if (supervisorUser != null)
        {
            _logger.LogInformation("Handling notification for staff {userId} to supervising the team {teamId} "
                , supervisorUser.Id
                ,notification.TeamId
                );

            await SendNotification(
                supervisorUser.Id,
                title,
                message,
                notification.ProjectId,
                notificationType, cancellationToken);
            
        }
        else
        {
            _logger.LogWarning("Could not find User for staff supervisor {Id}. Skipping.", notification.SupervisorStaffId);
        }
        
        var departmentTeam =
            await _universityStaffRepository.GetByDepartmentIdAsync(teamLeader.DepartmentId, cancellationToken);
        var departmentHead = departmentTeam.Where(d => d.IsHead)
            .Select(d => new { d.Name, d.Id }).FirstOrDefault();
            
        var userHead = await _userRepository.GetByStaffIdAsync(departmentHead.Id, cancellationToken);
        if(userHead is null)
            _logger.LogWarning("Could not find User for DepartmentHead {Id}. Skipping.", departmentHead.Id);
        
        var (titleHead, messageHead, notificationTypeHead) = GetNotificationContent("deptHead", notification.ProjectTitle,
            supervisorName.Name?? "غير محدد",teamLeader?.Name ?? "غير محدد");
        await SendNotification(
            userHead.Id,
            titleHead,
            messageHead,
            notification.ProjectId,
            notificationTypeHead,
            cancellationToken);
    }
    
    private static (string title, string message, NotificationType notificationType) GetNotificationContent(
        string to, 
        string projectTitle,string supervisorName,string teamName)
    {
        return to switch
        {
            "supervisor" => (
                "⭐ طلب إشراف على مشروع",
                $"تم اقتراحك كمشرف على مشروع '{projectTitle}'. يرجى مراجعة التفاصيل للموافقة أو الرفض."
                +"  يمكنك التواصل مع فريق "
                + "( "+ teamName +" )"
                ,
                NotificationType.SupervisionRequest
            ),
            "deptHead" => (
                "⭐ اقتراح مشرف جديد",
                "تم اقتراح المشرف "
                +" ( "+supervisorName+" ) " 
                +"للاشراف على مشروع "
                +"( "+projectTitle +" ) "
                +"من قبل فريق "
                + "( "+ teamName +" )"
                ,
                NotificationType.SupervisionRequest
            ),
            
            _ => (
                "⭐ اقتراح مشرف جديد",
                $"تم رفض الاشراف على مشروع '{projectTitle}' من قبل '{supervisorName}'.",
                NotificationType.SupervisionRequest
            )
        };
    }

    private async Task SendNotification(
        Guid userId,
        string title,
        string message,
        Guid projectId,
        NotificationType notificationType, CancellationToken cancellationToken
        )
    {
        // Create notification
        var notificationEntity = Notification.Create(
            userId,
            UserType.Staff,
            title,
            message,
            notificationType,
            projectId,
            "GraduationProject"
        );

        await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

        _logger.LogInformation(
            "Created notification {NotificationId} for user head {userId}",
            notificationEntity.Id,
            userId);

        // Send real-time notification
        await _notificationService.SendNotificationToUserAsync(
            userId,
            NotificationHelper.ToDto(notificationEntity),
            cancellationToken);
            
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}