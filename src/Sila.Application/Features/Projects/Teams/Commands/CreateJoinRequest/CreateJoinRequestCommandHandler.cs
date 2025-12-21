using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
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

        // Check if student is the leader
        if (team.LeaderId == request.StudentId)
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

        return Result.Success(joinRequest.Id);
    }
}

