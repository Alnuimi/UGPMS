using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

internal sealed class RejectInvitationCommandHandler : IRequestHandler<RejectInvitationCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectInvitationCommandHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(RejectInvitationCommand request, CancellationToken cancellationToken)
    {
        var teams = await _teamRepository.GetAllAsync(cancellationToken);
        var team = teams.FirstOrDefault(t => 
            t.JoinRequests.Any(r => r.Id == request.InvitationId && r.StudentId == request.StudentId));

        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamInvitation.NotFound",
                $"Invitation with ID {request.InvitationId} not found for this student.",
                "The specified invitation does not exist or does not belong to this student."
            ));
        }

        var joinRequest = team.JoinRequests.FirstOrDefault(r => r.Id == request.InvitationId);
        if (joinRequest == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamJoinRequest.NotFound",
                $"Join request with ID {request.InvitationId} not found.",
                "The specified join request does not exist in the system."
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

        team.RejectJoinRequest(request.InvitationId, "تم رفض الدعوة من قبل الطالب");

        _teamRepository.Update(team);

        // Create notification for team members (or leader if exists)
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        
        if (team.LeaderId.HasValue)
        {
            var notification = Notification.Create(
                team.LeaderId.Value,
                UserType.Student,
                "رفض دعوة",
                $"رفض {student?.Name} دعوتك للانضمام إلى الفريق",
                NotificationType.TeamInvitationRejected,
                team.Id,
                "Team"
            );
            await _notificationRepository.AddAsync(notification, cancellationToken);
        }
        else if (team.Members.Any())
        {
            // Notify all team members if no leader exists
            foreach (var member in team.Members)
            {
                var notification = Notification.Create(
                    member.StudentId,
                    UserType.Student,
                    "رفض دعوة",
                    $"رفض {student?.Name} دعوة الانضمام إلى الفريق",
                    NotificationType.TeamInvitationRejected,
                    team.Id,
                    "Team"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

