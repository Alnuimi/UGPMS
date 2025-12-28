using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AcceptInvitation;

internal sealed class AcceptInvitationCommandHandler : IRequestHandler<AcceptInvitationCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly INotificationService _notificationService;

    public AcceptInvitationCommandHandler(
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

    public async Task<Result<Unit>> Handle(AcceptInvitationCommand request, CancellationToken cancellationToken)
    {
        // البحث عن Team الذي يحتوي على هذه الدعوة
        // نحتاج للبحث في جميع Teams للعثور على Team الذي يحتوي على JoinRequest بهذا ID
        // لكن GetAllAsync لا يجلب JoinRequests، لذا سنستخدم طريقة أخرى
        
        // الحل: البحث مباشرة في TeamJoinRequests للعثور على TeamId
        var joinRequestForValidation = await _teamRepository.GetJoinRequestByIdAsync(request.InvitationId, cancellationToken);
        if (joinRequestForValidation == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamInvitation.NotFound",
                $"Invitation with ID {request.InvitationId} not found.",
                "The specified invitation does not exist in the system."
            ));
        }

        // التحقق من أن الدعوة تنتمي للطالب الصحيح
        if (joinRequestForValidation.StudentId != request.StudentId)
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "TeamInvitation.NotOwned",
                $"Invitation with ID {request.InvitationId} does not belong to this student.",
                "You can only accept invitations that were sent to you."
            ));
        }

        // جلب Team مع Details - هذا سيحتوي على JoinRequests collection متتبع
        // مهم: استخدام TeamId من joinRequestForValidation، لكن لا نستخدم الـ entity نفسه
        var teamWithDetails = await _teamRepository.GetByIdWithDetailsAsync(joinRequestForValidation.TeamId, cancellationToken);
        if (teamWithDetails == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team not found.",
                "The specified team does not exist in the system."
            ));
        }

        // البحث عن الدعوة في الـ Team - هذا هو الـ entity المتتبع الذي سنحدثه
        var teamJoinRequest = teamWithDetails.JoinRequests.FirstOrDefault(r => r.Id == request.InvitationId);
        if (teamJoinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.InvitationId} not found in team.",
                "The specified join request does not exist in the team."
            ));
        }

        // التحقق من أن الدعوة في حالة Pending
        if (teamJoinRequest.Status.Value != "Pending")
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamInvitation.NotPending",
                $"Cannot accept an invitation that is not pending. Current status: {teamJoinRequest.Status.Value}",
                "Only pending invitations can be accepted."
            ));
        }

        // استخدام Domain Method (يعدل Child Entity + يضيف Member + يحدث Root)
        teamWithDetails.ApproveJoinRequest(request.InvitationId, null);

        // Team متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // لا نحتاج لاستدعاء Update() للـ Team لأنه سيضع جميع الحقول في Modified حتى لو لم تتغير
        
        // تحديث Child Entity مباشرة عبر Repository
        // هذا مهم لأن RequestStatus هو value object وقد لا يكتشف EF Core التغيير تلقائياً
        _teamRepository.UpdateJoinRequest(teamJoinRequest);

        // جلب Member الجديد وإضافته
        var newMember = teamWithDetails.Members.FirstOrDefault(m => m.JoinRequestId == request.InvitationId);
        if (newMember != null)
        {
            // Member جديد، نحتاج لإضافته فقط (لا تحديث)
            await _teamRepository.AddMemberAsync(newMember, cancellationToken);
        }

        // Collect notifications to send real-time after save
        var notificationsToSend = new List<(Guid userId, Notification notification)>();

        // Create notification for team creator or leader
        // Note: Notification.UserId must be User.Id, not Student.Id
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        
        if (teamWithDetails.LeaderId.HasValue)
        {
            // Notify leader
            var leaderUser = await _userRepository.GetByStudentIdAsync(teamWithDetails.LeaderId.Value, cancellationToken);
            if (leaderUser != null)
            {
                var notification = Notification.Create(
                    leaderUser.Id, // Use User.Id, not Student.Id
                    UserType.Student,
                    "قبول دعوة",
                    $"قبل {student?.Name} دعوتك للانضمام إلى الفريق",
                    NotificationType.TeamInvitationAccepted,
                    teamWithDetails.Id,
                    "Team"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
                notificationsToSend.Add((leaderUser.Id, notification));
            }
        }
        else if (teamWithDetails.CreatorId.HasValue)
        {
            // Notify creator if no leader exists
            var creatorUser = await _userRepository.GetByStudentIdAsync(teamWithDetails.CreatorId.Value, cancellationToken);
            if (creatorUser != null)
            {
                var notification = Notification.Create(
                    creatorUser.Id, // Use User.Id, not Student.Id
                    UserType.Student,
                    "قبول دعوة",
                    $"قبل {student?.Name} دعوتك للانضمام إلى الفريق",
                    NotificationType.TeamInvitationAccepted,
                    teamWithDetails.Id,
                    "Team"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
                notificationsToSend.Add((creatorUser.Id, notification));
            }
        }
        else if (teamWithDetails.Members.Any())
        {
            // Fallback: Notify all team members if no leader or creator exists
            foreach (var member in teamWithDetails.Members.Where(m => m.StudentId != request.StudentId))
            {
                var memberUser = await _userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                if (memberUser != null)
                {
                    var notification = Notification.Create(
                        memberUser.Id, // Use User.Id, not Student.Id
                        UserType.Student,
                        "قبول دعوة",
                        $"قبل {student?.Name} دعوة الانضمام إلى الفريق",
                        NotificationType.TeamInvitationAccepted,
                        teamWithDetails.Id,
                        "Team"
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

        return Result.Success(Unit.Value);
    }
}

