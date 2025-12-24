using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

internal sealed class RejectInvitationCommandHandler : IRequestHandler<RejectInvitationCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectInvitationCommandHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(RejectInvitationCommand request, CancellationToken cancellationToken)
    {
        // البحث مباشرة في TeamJoinRequests للعثور على TeamId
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
                "You can only reject invitations that were sent to you."
            ));
        }

        // جلب Team مع Details - هذا سيحتوي على JoinRequests collection متتبع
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
        var joinRequest = teamWithDetails.JoinRequests.FirstOrDefault(r => r.Id == request.InvitationId);
        if (joinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.InvitationId} not found in team.",
                "The specified join request does not exist in the team."
            ));
        }

        if (joinRequest.Status.Value != "Pending")
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamInvitation.NotPending",
                $"Cannot reject an invitation that is not pending. Current status: {joinRequest.Status.Value}",
                "Only pending invitations can be rejected."
            ));
        }

        // استخدام Domain Method
        teamWithDetails.RejectJoinRequest(request.InvitationId, "تم رفض الدعوة من قبل الطالب");

        // Team متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // تحديث Child Entity مباشرة
        _teamRepository.UpdateJoinRequest(joinRequest);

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
                    "رفض دعوة",
                    $"رفض {student?.Name} دعوتك للانضمام إلى الفريق",
                    NotificationType.TeamInvitationRejected,
                    teamWithDetails.Id,
                    "Team"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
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
                    "رفض دعوة",
                    $"رفض {student?.Name} دعوتك للانضمام إلى الفريق",
                    NotificationType.TeamInvitationRejected,
                    teamWithDetails.Id,
                    "Team"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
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
                        "رفض دعوة",
                        $"رفض {student?.Name} دعوة الانضمام إلى الفريق",
                        NotificationType.TeamInvitationRejected,
                        teamWithDetails.Id,
                        "Team"
                    );
                    await _notificationRepository.AddAsync(notification, cancellationToken);
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

