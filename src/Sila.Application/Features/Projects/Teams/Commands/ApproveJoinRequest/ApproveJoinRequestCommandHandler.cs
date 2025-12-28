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

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;

internal sealed class ApproveJoinRequestCommandHandler : IRequestHandler<ApproveJoinRequestCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly INotificationService _notificationService;

    public ApproveJoinRequestCommandHandler(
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

    public async Task<Result<Unit>> Handle(ApproveJoinRequestCommand request, CancellationToken cancellationToken)
    {
        // Use GetByIdWithDetailsAsync to include Members and JoinRequests
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        var joinRequest = team.JoinRequests.FirstOrDefault(r => r.Id == request.RequestId);
        if (joinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.RequestId} not found.",
                "The specified join request does not exist in the system."
            ));
        }

        // استخدام Domain Method (يعدل Child Entity + يضيف Member + يحدث Root)
        team.ApproveJoinRequest(request.RequestId, request.Message);

        // Team متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // لا نحتاج لاستدعاء Update() للـ Team لأنه سيضع جميع الحقول في Modified حتى لو لم تتغير
        
        // تحديث Child Entity مباشرة عبر Repository
        _teamRepository.UpdateJoinRequest(joinRequest);

        // جلب Member الجديد وإضافته
        var newMember = team.Members.FirstOrDefault(m => m.JoinRequestId == request.RequestId);
        if (newMember != null)
        {
            // Member جديد، نحتاج لإضافته فقط (لا تحديث)
            await _teamRepository.AddMemberAsync(newMember, cancellationToken);
        }

        // Create notification for the approved student
        // Note: Notification.UserId must be User.Id, not Student.Id
        var student = await _studentRepository.GetByIdAsync(joinRequest.StudentId, cancellationToken);
        var studentUser = await _userRepository.GetByStudentIdAsync(joinRequest.StudentId, cancellationToken);
        
        if (studentUser != null)
        {
            string approverName = "أحد أعضاء الفريق";
            if (team.LeaderId.HasValue)
            {
                var leader = await _studentRepository.GetByIdAsync(team.LeaderId.Value, cancellationToken);
                approverName = leader?.Name ?? "قائد الفريق";
            }
            else if (team.CreatorId.HasValue)
            {
                var creator = await _studentRepository.GetByIdAsync(team.CreatorId.Value, cancellationToken);
                approverName = creator?.Name ?? "منشئ الفريق";
            }
            else if (team.Members.Any())
            {
                var firstMember = team.Members.First();
                var member = await _studentRepository.GetByIdAsync(firstMember.StudentId, cancellationToken);
                approverName = member?.Name ?? "أحد أعضاء الفريق";
            }
            
            var notification = Notification.Create(
                studentUser.Id, // Use User.Id, not Student.Id
                UserType.Student,
                "تم قبول طلب الانضمام",
                $"تم قبول طلبك للانضمام إلى فريق من قبل {approverName}",
                NotificationType.TeamJoinRequestApproved,
                team.Id,
                "Team"
            );

            await _notificationRepository.AddAsync(notification, cancellationToken);
            
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            
            // Send real-time notification
            await _notificationService.SendNotificationToUserAsync(
                studentUser.Id,
                NotificationHelper.ToDto(notification),
                cancellationToken);
        }
        else
        {
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }

        return Result.Success(Unit.Value);
    }
}

