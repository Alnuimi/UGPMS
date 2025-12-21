using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectJoinRequest;

internal sealed class RejectJoinRequestCommandHandler : IRequestHandler<RejectJoinRequestCommand, Unit>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectJoinRequestCommandHandler(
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

    public async Task<Unit> Handle(RejectJoinRequestCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with ID {request.TeamId} not found.");
        }

        var joinRequest = team.JoinRequests.FirstOrDefault(r => r.Id == request.RequestId);
        if (joinRequest == null)
        {
            throw new KeyNotFoundException($"Join request with ID {request.RequestId} not found.");
        }

        team.RejectJoinRequest(request.RequestId, request.Message);

        _teamRepository.Update(team);

        // Create notification for the rejected student
        var leader = await _studentRepository.GetByIdAsync(team.LeaderId, cancellationToken);
        
        var notification = Notification.Create(
            joinRequest.StudentId,
            UserType.Student,
            "تم رفض طلب الانضمام",
            $"تم رفض طلبك للانضمام إلى فريق {leader?.Name ?? "قائد الفريق"}" + 
            (string.IsNullOrWhiteSpace(request.Message) ? "" : $": {request.Message}"),
            NotificationType.TeamJoinRequestRejected,
            team.Id,
            "Team"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

