using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;

internal sealed class ApproveJoinRequestCommandHandler : IRequestHandler<ApproveJoinRequestCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ApproveJoinRequestCommandHandler(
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

    public async Task<Result<Unit>> Handle(ApproveJoinRequestCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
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

        team.ApproveJoinRequest(request.RequestId, request.Message);

        _teamRepository.Update(team);

        // Create notification for the approved student
        var student = await _studentRepository.GetByIdAsync(joinRequest.StudentId, cancellationToken);
        var leader = await _studentRepository.GetByIdAsync(team.LeaderId, cancellationToken);
        
        var notification = Notification.Create(
            joinRequest.StudentId,
            UserType.Student,
            "تم قبول طلب الانضمام",
            $"تم قبول طلبك للانضمام إلى فريق {leader?.Name ?? "قائد الفريق"}",
            NotificationType.TeamJoinRequestApproved,
            team.Id,
            "Team"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

