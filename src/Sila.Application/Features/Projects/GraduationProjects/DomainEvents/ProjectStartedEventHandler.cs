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

internal sealed class ProjectStartedEventHandler
    : INotificationHandler<ProjectStartedEvent>
{
    private readonly IUniversityStaffRepository _universityStaffRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUserRepository _userRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationService _notificationService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ProjectStartedEventHandler> _logger;

    public ProjectStartedEventHandler(
        IUniversityStaffRepository universityStaffRepository,
        IGraduationProjectRepository projectRepository,
        IDepartmentRepository departmentRepository,
        ITeamRepository teamRepository,
        IUserRepository userRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        INotificationService notificationService,
        IUnitOfWork unitOfWork,
        ILogger<ProjectStartedEventHandler> logger)
    {
        _universityStaffRepository = universityStaffRepository;
        _projectRepository = projectRepository;
        _departmentRepository = departmentRepository;
        _teamRepository = teamRepository;
        _userRepository = userRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _notificationService = notificationService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }
    public async Task Handle(ProjectStartedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Handling ProjectStartedEvent for project {ProjectId} team {TeamId} by supervisor {SupervisorId}",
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
        var supervisorName =  await _universityStaffRepository.GetByIdAsync(notification.SupervisorStaffId, cancellationToken);
        
        // Notify Team Members to starting project
        #region Team Members
        
        var studentId = team.LeaderId ?? team.CreatorId;
        var teamLeader = await _studentRepository.GetByIdAsync(studentId.Value,cancellationToken);
        
       
        
        var (title, message, notificationType) = GetNotificationContent("students", notification.ProjectTitle,
            supervisorName.Name?? "غير محدد",teamLeader?.Name ?? "غير محدد");
        
        var notifiedCount = 0;
        // Send notification to all team members
        foreach (var member in team.Members)
        {
            // Get user by student ID
            var studentUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
            if (studentUser == null)
            {
                _logger.LogWarning("Could not find User for student {StudentId}. Skipping.", member.StudentId);
                continue;
            }

            // Create notification
            var notificationEntity = Notification.Create(
                studentUser.Id,
                UserType.Student,
                title,
                message,
                notificationType,
                notification.ProjectId,
                "GraduationProject"
            );

            await _notificationRepository.AddAsync(notificationEntity, cancellationToken);

            _logger.LogInformation(
                "Sending notification {NotificationId} for student {StudentUserId}",
                notificationEntity.Id,
                studentUser.Id);

            // Send real-time notification
            await _notificationService.SendNotificationToUserAsync(
                studentUser.Id,
                NotificationHelper.ToDto(notificationEntity),
                cancellationToken);
            
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            notifiedCount++;
            
            
        }
        
        _logger.LogInformation(
            "Completed handling ProjectStartedEvent. Sent {NotifiedCount} notifications for team {TeamId} (Project: {ProjectId}, Staff(Supervisord): {SupervisorId})",
            notifiedCount,
            notification.TeamId,
            notification.ProjectId,
            notification.SupervisorStaffId);
        #endregion
        
        // Notify Department Head to starting project
        #region Department Head
        
        var departmentTeam =
            await _universityStaffRepository.GetByDepartmentIdAsync(teamLeader.DepartmentId, cancellationToken);
        var departmentHead = departmentTeam.Where(d => d.IsHead)
            .Select(d => new { d.Name, d.Id }).FirstOrDefault();
            
        var userHead = await _userRepository.GetByStaffIdAsync(departmentHead.Id, cancellationToken);
        if (userHead is null)
        {
            _logger.LogWarning("Could not find User for DepartmentHead {Id}. Skipping.", departmentHead.Id);
        }
        else
        {
            var (titleHead, messageHead, notificationTypeHead) = GetNotificationContent("deptHead",
                notification.ProjectTitle,
                supervisorName.Name ?? "غير محدد", teamLeader?.Name ?? "غير محدد");
            await SendNotification(
                userHead.Id,
                titleHead,
                messageHead,
                notification.ProjectId,
                notificationTypeHead,
                cancellationToken);

            _logger.LogInformation(
                "Completed handling ProjectStartedEvent. Sent {NotifiedCount} notifications for Head Department {HeadId} (Project: {ProjectId}, Staff(Supervisord): {SupervisorId})",
                notifiedCount,
                userHead.Id,
                notification.ProjectId,
                notification.SupervisorStaffId);
        }

        #endregion
        
        // Notify Supervisor Project to starting project
        #region Supervisor

        var departmentName = await _departmentRepository.GetByHeadIdAsync(departmentHead.Id, cancellationToken);

        var supervisorUser = await _userRepository.GetByStaffIdAsync(notification.SupervisorStaffId, cancellationToken);
        if (supervisorUser is null)
        {
            _logger.LogWarning("Could not find User for Supervisor {Id}. Skipping.",notification.SupervisorStaffId);
            return;
        }
        
        var (titleSupervisor, messageSupervisor, notificationTypeSupervisor) = GetNotificationContent("supervisor",
            notification.ProjectTitle,
            supervisorName.Name ?? "غير محدد", teamLeader?.Name ?? "غير محدد",departmentName?.Name ?? "غير محدد");
        
        await SendNotification(
            supervisorUser.Id,
            titleSupervisor,
            messageSupervisor,
            notification.ProjectId,
            notificationTypeSupervisor,
            cancellationToken);

        _logger.LogInformation(
            "Completed handling ProjectStartedEvent. Sent {NotifiedCount} notifications for Supervisor {SupervisorId} (Project: {ProjectId}, Team {TeamId})",
            notifiedCount,
            supervisorUser.Id,
            notification.ProjectId,
            team.Id);
        #endregion


    }
    
     private static (string title, string message, NotificationType notificationType) GetNotificationContent(
        string to, 
        string projectTitle,string supervisorName,string teamName, string deptName = "")
    {
        return to switch
        {
            "students" => (
                "🚀 بدء المشروع",
               
                $"تم بدء العمل على مشروع '{projectTitle}'. يمكنك الآن البدء في تقديم التسليمات.",
            
                NotificationType.ProjectStarted
            ),
            "deptHead" => (
                "🚀 بدء المشروع",
                "تم بدء العمل على مشروع " 
                +"( "+projectTitle +" ) "
                +"من قبل الفريق "
                + "( "+ teamName +" )"
                +" بإشراف المشرف "
                + "( "+ supervisorName +" )"
                ,
                NotificationType.ProjectStarted
            ),
            "supervisor" => (
                "🚀 بدء المشروع",
                "تم بدء العمل على مشروع " 
                +"( "+projectTitle +" ) "
                +"من قبل الفريق "
                + "( "+ teamName +" )"
                +" القسم:- "+deptName+" "
               
                ,
                NotificationType.ProjectStarted
            ),
            _ => (
                "🚀 بدء المشروع",
                $"تم بدء العمل على مشروع '{projectTitle}' من قبل الفريق '{teamName}'.",
                NotificationType.ProjectStarted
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