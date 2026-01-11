using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Notifications.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.DomainEvents;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeDiscussion;

internal sealed class ProposeDiscussionCommandHandler : IRequestHandler<ProposeDiscussionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IRoomRepository _roomRepository;
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationService _notificationService;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ProposeDiscussionCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUniversityStaffRepository staffRepository,
        IRoomRepository roomRepository,
        IDeliverableRepository deliverableRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        INotificationService notificationService,
        IDepartmentRepository departmentRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _staffRepository = staffRepository;
        _roomRepository = roomRepository;
        _deliverableRepository = deliverableRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _notificationService = notificationService;
        _departmentRepository = departmentRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ProposeDiscussionCommand request, CancellationToken cancellationToken)
    {
        // Get project with details
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        var deliverableNotEvaluation = await _deliverableRepository.GetByProjectIdIfNoEvaluationsAsync(request.ProjectId, cancellationToken);
        if(deliverableNotEvaluation is not null)
        {
             return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.DeliverableNotEvaluation",
                $"Project with ID {request.ProjectId} it have deliverable not evaluation.",
                "The specified graduation project it have deliverable not evaluation."
            ));
        }


        // Validate chairperson exists
        var chairperson = await _staffRepository.GetByIdAsync(request.ChairpersonId, cancellationToken);
        if (chairperson == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "UniversityStaff.NotFound",
                $"Staff member with ID {request.ChairpersonId} not found.",
                "The specified chairperson does not exist in the system."
            ));
        }

        // Validate all members exist
        foreach (var memberId in request.MemberIds)
        {
            var member = await _staffRepository.GetByIdAsync(memberId, cancellationToken);
            if (member == null)
            {
                return Result.Failure<Unit>(Error.NotFound(
                    "UniversityStaff.NotFoundMember",
                    $"Staff member with ID {memberId} not found.",
                    "One or more committee members do not exist in the system."
                ));
            }
        }

        // Validate room if provided
        if (request.RoomId.HasValue)
        {
            var room = await _roomRepository.GetByIdAsync(request.RoomId.Value, cancellationToken);
            if (room == null)
            {
                return Result.Failure<Unit>(Error.NotFound(
                    "Room.NotFound",
                    $"Room with ID {request.RoomId.Value} not found.",
                    "The specified room does not exist in the system."
                ));
            }

            // Check room availability
            var isRoomAvailable = await _roomRepository.IsRoomAvailableAsync(
                request.RoomId.Value,
                request.DiscussionDate,
                cancellationToken);

            if (!isRoomAvailable)
            {
                return Result.Failure<Unit>(Error.Validation(
                    "Room.NotAvailable",
                    "The selected room is not available at the specified date and time.",
                    "Please select a different room or time."
                ));
            }

            // Check room capacity (chairperson + members + team members)
            var totalPeople = 1 + request.MemberIds.Count; // Chairperson + members
            if (project.TeamId.HasValue)
            {
                var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
                if (team != null)
                {
                    totalPeople += team.Members.Count;
                }
            }

            if (!room.HasSufficientCapacity(totalPeople))
            {
                return Result.Failure<Unit>(Error.Validation(
                    "Room.InsufficientCapacity",
                    $"The selected room does not have sufficient capacity for {totalPeople} people.",
                    "Please select a room with larger capacity."
                ));
            }
        }

        // Check committee availability (no overlapping discussions)
        // This is a simplified check - in production, you might want more sophisticated scheduling
        var allCommitteeMembers = new List<Guid> { request.ChairpersonId };
        allCommitteeMembers.AddRange(request.MemberIds);

        // Validate project status
        if (project.Status != ProjectStatus.InProgress && project.Status != ProjectStatus.Defended)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProposeDiscussion.InvalidStatus",
                $"Cannot propose discussion for project with status {project.Status.Value}",
                "The project must be in progress or defended status to propose a discussion."
            ));
        }

        // Check if there's already a pending or approved discussion
        var existingCommittee = project.DiscussionCommittees
            .FirstOrDefault(c => c.Status.Value != "Cancelled");
        
        if (existingCommittee != null)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProposeDiscussion.AlreadyExists",
                "A discussion committee already exists for this project. Use ChangeDiscussion instead.",
                "Please use the change discussion feature to modify the existing discussion."
            ));
        }

        // Create committee directly and add to repository
        // This avoids modifying the tracked project entity's collection,
        // which would cause EF Core to attempt UPDATE on the project
        try
        {
            // Create committee using domain factory method
            var committee = DiscussionCommittee.Create(
                project.Id,
                request.ChairpersonId,
                request.MemberIds,
                request.DiscussionDate,
                request.RoomId,
                request.ProposedBy);
            
            committee.MarkAsPendingReview();
            
            // Add committee directly to repository - this avoids touching the tracked project entity
            await _projectRepository.AddDiscussionCommitteeAsync(committee, cancellationToken);
            
            // Raise domain events using public method (doesn't modify collection)
            project.RaiseDiscussionProposedEvents(
                committee.Id,
                request.DiscussionDate,
                request.ChairpersonId,
                request.MemberIds.ToList(),
                request.RoomId,
                request.ProposedBy ?? Guid.Empty);

            // DO NOT call Update() on project
            // We only added a child entity to DbContext, and raised domain events
            // EF Core will track the committee as Added, but won't UPDATE the project
            // because we didn't modify the project's collection or properties

            // Notify team members
            if (project.TeamId.HasValue)
            {
                var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
                if (team != null)
                {
                    foreach (var member in team.Members)
                    {
                        // Get User.Id from StudentId
                        var studentUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                        if (studentUser != null)
                        {
                            var notification = Domain.Common.Entities.Notification.Create(
                                studentUser.Id,
                                Domain.Common.ValueObjects.UserType.Student,
                                "اقتراح موعد المناقشة",
                                $"تم اقتراح موعد مناقشة مشروع '{project.Title.Value}' في {request.DiscussionDate:yyyy-MM-dd HH:mm}. في انتظار موافقة القسم.",
                                Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                                project.Id,
                                "GraduationProject"
                            );
                            await _notificationRepository.AddAsync(notification, cancellationToken);
                            
                            // Send real-time notification via SignalR
                            var notificationDto = new NotificationDto
                            {
                                Id = notification.Id,
                                UserId = notification.UserId,
                                UserType = notification.UserType.Value,
                                Title = notification.Title,
                                Message = notification.Message,
                                Type = notification.Type.Value,
                                RelatedEntityId = notification.RelatedEntityId,
                                RelatedEntityType = notification.RelatedEntityType,
                                IsRead = notification.IsRead,
                                CreatedDate = notification.CreatedAt
                            };
                            await _notificationService.SendNotificationToUserAsync(studentUser.Id, notificationDto, cancellationToken);
                        }
                    }
                }
            }

            // Notify committee members
            foreach (var memberId in allCommitteeMembers)
            {
                // Get User.Id from StaffId
                var staffUser = await _userRepository.GetByStaffIdAsync(memberId, cancellationToken);
                if (staffUser != null)
                {
                    var notification = Domain.Common.Entities.Notification.Create(
                        staffUser.Id,
                        Domain.Common.ValueObjects.UserType.Staff,
                        "اقتراح موعد المناقشة",
                        $"تم اقتراحك في لجنة مناقشة مشروع '{project.Title.Value}' في {request.DiscussionDate:yyyy-MM-dd HH:mm}. في انتظار موافقة القسم.",
                        Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                        project.Id,
                        "GraduationProject"
                    );
                    await _notificationRepository.AddAsync(notification, cancellationToken);
                    
                    // Send real-time notification via SignalR
                    var notificationDto = new NotificationDto
                    {
                        Id = notification.Id,
                        UserId = notification.UserId,
                        UserType = notification.UserType.Value,
                        Title = notification.Title,
                        Message = notification.Message,
                        Type = notification.Type.Value,
                        RelatedEntityId = notification.RelatedEntityId,
                        RelatedEntityType = notification.RelatedEntityType,
                        IsRead = notification.IsRead,
                        CreatedDate = notification.CreatedAt
                    };
                    await _notificationService.SendNotificationToUserAsync(staffUser.Id, notificationDto, cancellationToken);
                }
            }

            // Notify department head
            await NotifyDepartmentHeadAsync(project, request.DiscussionDate, cancellationToken);

            // Notify supervisor
            await NotifySupervisorAsync(project, request.DiscussionDate, cancellationToken);

            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return Result.Success(Unit.Value);
        }
        catch (ArgumentException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProposeDiscussion.InvalidInput",
                ex.Message,
                "Please provide valid discussion details."
            ));
        }
        catch (InvalidOperationException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProposeDiscussion.InvalidStatus",
                ex.Message,
                "The project must be in progress or defended status to propose a discussion."
            ));
        }
    }

    private async Task NotifyDepartmentHeadAsync(
        GraduationProject project,
        DateTime discussionDate,
        CancellationToken cancellationToken)
    {
        try
        {
            // Get project's department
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
            else if (project.StudentId.HasValue)
            {
                var student = await _studentRepository.GetByIdAsync(project.StudentId.Value, cancellationToken);
                if (student != null)
                {
                    departmentId = student.DepartmentId;
                }
            }

            if (!departmentId.HasValue)
                return;

            // Get department and find head
            var department = await _departmentRepository.GetByIdAsync(departmentId.Value, cancellationToken);
            if (department == null || !department.HeadId.HasValue)
                return;

            // Get department head user
            var departmentHeadUser = await _userRepository.GetByStaffIdAsync(department.HeadId.Value, cancellationToken);
            if (departmentHeadUser == null)
                return;

            // Create notification
            var notification = Domain.Common.Entities.Notification.Create(
                departmentHeadUser.Id,
                Domain.Common.ValueObjects.UserType.Staff,
                "اقتراح موعد مناقشة جديد",
                $"تم اقتراح موعد مناقشة لمشروع '{project.Title.Value}' في {discussionDate:yyyy-MM-dd HH:mm}. يرجى مراجعة والاعتماد.",
                Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                project.Id,
                "GraduationProject"
            );
            await _notificationRepository.AddAsync(notification, cancellationToken);

            // Send real-time notification
            var notificationDto = new NotificationDto
            {
                Id = notification.Id,
                UserId = notification.UserId,
                UserType = notification.UserType.Value,
                Title = notification.Title,
                Message = notification.Message,
                Type = notification.Type.Value,
                RelatedEntityId = notification.RelatedEntityId,
                RelatedEntityType = notification.RelatedEntityType,
                IsRead = notification.IsRead,
                 CreatedDate = notification.CreatedAt
            };
            await _notificationService.SendNotificationToUserAsync(departmentHeadUser.Id, notificationDto, cancellationToken);
        }
        catch (Exception ex)
        {
            // Log error but don't fail the entire operation if notification fails
            // TODO: Add logging here if ILogger is available
            System.Diagnostics.Debug.WriteLine($"Error notifying department head: {ex.Message}");
        }
    }

    private async Task NotifySupervisorAsync(
        GraduationProject project,
        DateTime discussionDate,
        CancellationToken cancellationToken)
    {
        try
        {
            // Get the first supervisor (primary supervisor) from the project
            var supervisor = project.Supervisors?.FirstOrDefault();
            if (supervisor == null)
                return;

            // Get supervisor user
            var supervisorUser = await _userRepository.GetByStaffIdAsync(supervisor.StaffId, cancellationToken);
            if (supervisorUser == null)
                return;

            // Create notification
            var notification = Domain.Common.Entities.Notification.Create(
                supervisorUser.Id,
                Domain.Common.ValueObjects.UserType.Staff,
                "اقتراح موعد مناقشة مشروعك",
                $"تم اقتراح موعد مناقشة لمشروع '{project.Title.Value}' الذي تشرف عليه في {discussionDate:yyyy-MM-dd HH:mm}. في انتظار موافقة القسم.",
                Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                project.Id,
                "GraduationProject"
            );
            await _notificationRepository.AddAsync(notification, cancellationToken);

            // Send real-time notification
            var notificationDto = new NotificationDto
            {
                Id = notification.Id,
                UserId = notification.UserId,
                UserType = notification.UserType.Value,
                Title = notification.Title,
                Message = notification.Message,
                Type = notification.Type.Value,
                RelatedEntityId = notification.RelatedEntityId,
                RelatedEntityType = notification.RelatedEntityType,
                IsRead = notification.IsRead,
                 CreatedDate = notification.CreatedAt
            };
            await _notificationService.SendNotificationToUserAsync(supervisorUser.Id, notificationDto, cancellationToken);
        }
        catch (Exception ex)
        {
            // Log error but don't fail the entire operation if notification fails
            // TODO: Add logging here if ILogger is available
            System.Diagnostics.Debug.WriteLine($"Error notifying supervisor: {ex.Message}");
        }
    }
}

