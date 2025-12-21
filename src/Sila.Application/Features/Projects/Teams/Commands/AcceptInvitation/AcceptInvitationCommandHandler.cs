using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Commands.AcceptInvitation;

internal sealed class AcceptInvitationCommandHandler : IRequestHandler<AcceptInvitationCommand, Unit>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AcceptInvitationCommandHandler(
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

    public async Task<Unit> Handle(AcceptInvitationCommand request, CancellationToken cancellationToken)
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
            throw new InvalidOperationException($"Cannot accept an invitation that is not pending. Current status: {joinRequest.Status.Value}");
        }

        team.ApproveJoinRequest(request.InvitationId, null);

        _teamRepository.Update(team);

        // Create notification for team leader
        var leader = await _studentRepository.GetByIdAsync(team.LeaderId, cancellationToken);
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        
        var notification = Notification.Create(
            team.LeaderId,
            UserType.Student,
            "قبول دعوة",
            $"قبل {student?.Name} دعوتك للانضمام إلى الفريق",
            NotificationType.TeamInvitationAccepted,
            team.Id,
            "Team"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

