using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;

internal sealed class CreateJoinRequestCommandHandler : IRequestHandler<CreateJoinRequestCommand, Result<Guid>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly INotificationService _notificationService;

    public CreateJoinRequestCommandHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork,
        INotificationService notificationService)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _notificationService = notificationService;
    }

    public async Task<Result<Guid>> Handle(CreateJoinRequestCommand request, CancellationToken cancellationToken)
    {
        // Find team by join link
        var team = await _teamRepository.GetByJoinLinkAsync(request.JoinLink, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Team.NotFound",
                $"Team with join link '{request.JoinLink}' not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Verify that TeamId matches the team found by join link
        if (team.Id != request.TeamId)
        {
            return Result.Failure<Guid>(Error.Validation(
                "TeamJoinRequest.TeamIdMismatch",
                "Team ID does not match the join link.",
                "The provided TeamId does not match the team associated with the join link."
            ));
        }

        // Verify student exists
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        if (student == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Student.NotFound",
                $"Student with ID {request.StudentId} not found.",
                "The specified student does not exist in the system."
            ));
        }

        // Check if student is already the leader (if leader exists)
        if (team.LeaderId.HasValue && team.LeaderId.Value == request.StudentId)
        {
            return Result.Failure<Guid>(Error.BusinessRule(
                "TeamJoinRequest.LeaderCannotRequest",
                "Team leader cannot send a join request to their own team.",
                "The team leader is already a member of the team."
            ));
        }

        // Check if student is already a member
        if (team.Members.Any(m => m.StudentId == request.StudentId))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "TeamJoinRequest.AlreadyMember",
                "Student is already a member of this team.",
                "The student is already part of the team."
            ));
        }

        // Check if student already has a pending request
        if (team.JoinRequests.Any(r => r.StudentId == request.StudentId && r.Status == RequestStatus.Pending))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "TeamJoinRequest.PendingRequestExists",
                "Student already has a pending join request for this team.",
                "A pending join request already exists for this student."
            ));
        }

        // Create join request
        var joinRequest = TeamJoinRequest.Create(team.Id, request.StudentId, JoinRequestType.ByLink);
        
        // Add join request directly through repository to avoid concurrency issues
        // This avoids updating the Team entity which can cause concurrency exceptions
        await _teamRepository.AddJoinRequestAsync(joinRequest, cancellationToken);

        // Collect notifications to send real-time after save
        var notificationsToSend = new List<(Guid userId, Notification notification)>();

        // Create notification for team creator or leader
        // Note: Notification.UserId must be User.Id, not Student.Id
        if (team.LeaderId.HasValue)
        {
            // Notify leader
            var leaderUser = await _userRepository.GetByStudentIdAsync(team.LeaderId.Value, cancellationToken);
            if (leaderUser != null)
            {
                var notification = Notification.Create(
                    leaderUser.Id, // Use User.Id, not Student.Id
                    UserType.Student,
                    "طلب انضمام جديد",
                    $"طلب {student.Name} الانضمام إلى فريقك",
                    NotificationType.TeamJoinRequest,
                    joinRequest.Id,
                    "TeamJoinRequest"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
                notificationsToSend.Add((leaderUser.Id, notification));
            }
        }
        else if (team.CreatorId.HasValue)
        {
            // Notify creator if no leader exists
            var creatorUser = await _userRepository.GetByStudentIdAsync(team.CreatorId.Value, cancellationToken);
            if (creatorUser != null)
            {
                var notification = Notification.Create(
                    creatorUser.Id, // Use User.Id, not Student.Id
                    UserType.Student,
                    "طلب انضمام جديد",
                    $"طلب {student.Name} الانضمام إلى فريقك",
                    NotificationType.TeamJoinRequest,
                    joinRequest.Id,
                    "TeamJoinRequest"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
                notificationsToSend.Add((creatorUser.Id, notification));
            }
        }
        else if (team.Members.Any())
        {
            // Fallback: Notify all team members if no leader or creator exists
            foreach (var member in team.Members)
            {
                var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (memberUser != null)
                {
                    var notification = Notification.Create(
                        memberUser.Id, // Use User.Id, not Student.Id
                        UserType.Student,
                        "طلب انضمام جديد",
                        $"طلب {student.Name} الانضمام إلى فريقك",
                        NotificationType.TeamJoinRequest,
                        joinRequest.Id,
                        "TeamJoinRequest"
                    );
                    await _notificationRepository.AddAsync(notification, cancellationToken);
                    notificationsToSend.Add((memberUser.Id, notification));
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Send real-time notifications
        foreach (var (userId, notification) in notificationsToSend)
        {
            await _notificationService.SendNotificationToUserAsync(
                userId,
                NotificationHelper.ToDto(notification),
                cancellationToken);
        }

        return Result.Success(joinRequest.Id);
    }
}

