using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

internal sealed class RejectInvitationCommandHandler : IRequestHandler<RejectInvitationCommand, Unit>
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

    public async Task<Unit> Handle(RejectInvitationCommand request, CancellationToken cancellationToken)
    {
        var teams = await _teamRepository.GetAllAsync(cancellationToken);
        var team = teams.FirstOrDefault(t => 
            t.JoinRequests.Any(r => r.Id == request.InvitationId && r.StudentId == request.StudentId));

        if (team == null)
        {
            throw new KeyNotFoundException($"Invitation with ID {request.InvitationId} not found for this student.");
        }

        var joinRequest = team.JoinRequests.FirstOrDefault(r => r.Id == request.InvitationId);
        if (joinRequest == null)
        {
            throw new KeyNotFoundException($"Join request with ID {request.InvitationId} not found.");
        }

        if (joinRequest.Status.Value != "Pending")
        {
            throw new InvalidOperationException($"Cannot reject an invitation that is not pending. Current status: {joinRequest.Status.Value}");
        }

        team.RejectJoinRequest(request.InvitationId, "تم رفض الدعوة من قبل الطالب");

        _teamRepository.Update(team);

        // Create notification for team leader
        var leader = await _studentRepository.GetByIdAsync(team.LeaderId, cancellationToken);
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        
        var notification = Notification.Create(
            team.LeaderId,
            UserType.Student,
            "رفض دعوة",
            $"رفض {student?.Name} دعوتك للانضمام إلى الفريق",
            NotificationType.TeamInvitationRejected,
            team.Id,
            "Team"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

