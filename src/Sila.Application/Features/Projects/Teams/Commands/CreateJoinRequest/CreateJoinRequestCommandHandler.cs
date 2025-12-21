using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;

internal sealed class CreateJoinRequestCommandHandler : IRequestHandler<CreateJoinRequestCommand, Guid>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateJoinRequestCommandHandler(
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

    public async Task<Guid> Handle(CreateJoinRequestCommand request, CancellationToken cancellationToken)
    {
        // Find team by join link
        var team = await _teamRepository.GetByJoinLinkAsync(request.JoinLink, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with join link '{request.JoinLink}' not found.");
        }

        // Verify student exists
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        if (student == null)
        {
            throw new KeyNotFoundException($"Student with ID {request.StudentId} not found.");
        }

        // Check if student is the leader
        if (team.LeaderId == request.StudentId)
        {
            throw new InvalidOperationException("Team leader cannot send a join request to their own team.");
        }

        // Check if student is already a member
        if (team.Members.Any(m => m.StudentId == request.StudentId))
        {
            throw new InvalidOperationException("Student is already a member of this team.");
        }

        // Check if student already has a pending request
        if (team.JoinRequests.Any(r => r.StudentId == request.StudentId && r.Status == RequestStatus.Pending))
        {
            throw new InvalidOperationException("Student already has a pending join request for this team.");
        }

        // Create join request
        var joinRequest = TeamJoinRequest.Create(team.Id, request.StudentId, JoinRequestType.ByLink);
        team.AddJoinRequest(joinRequest);

        _teamRepository.Update(team);

        // Create notification for team leader
        var notification = Notification.Create(
            team.LeaderId,
            UserType.Student,
            "طلب انضمام جديد",
            $"طلب {student.Name} الانضمام إلى فريقك",
            NotificationType.TeamJoinRequest,
            joinRequest.Id,
            "TeamJoinRequest"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return joinRequest.Id;
    }
}

