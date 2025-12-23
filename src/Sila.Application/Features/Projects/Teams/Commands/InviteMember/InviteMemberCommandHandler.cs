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

namespace Sila.Application.Features.Projects.Teams.Commands.InviteMember;

internal sealed class InviteMemberCommandHandler : IRequestHandler<InviteMemberCommand, Result<Guid>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public InviteMemberCommandHandler(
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

    public async Task<Result<Guid>> Handle(InviteMemberCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Find student by one of the provided identifiers
        var student = await FindStudentAsync(request.StudentNumber, request.Email, request.PhoneNumber, cancellationToken);
        if (student == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Student.NotFound",
                "Student not found with the provided information.",
                "No student was found matching the provided StudentNumber, Email, or PhoneNumber."
            ));
        }

        // Check if student is already a member
        if (team.Members.Any(m => m.StudentId == student.Id))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "TeamInvitation.AlreadyMember",
                "Student is already a member of this team.",
                "The student is already part of the team."
            ));
        }

        // Check if student already has a pending invitation
        if (team.JoinRequests.Any(r => r.StudentId == student.Id && r.RequestType == JoinRequestType.ByInvitation && r.Status == RequestStatus.Pending))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "TeamInvitation.PendingInvitationExists",
                "Student already has a pending invitation for this team.",
                "A pending invitation already exists for this student."
            ));
        }

        // Create join request with invitation type
        var joinRequest = TeamJoinRequest.Create(team.Id, student.Id, JoinRequestType.ByInvitation);
        team.AddJoinRequest(joinRequest);

        _teamRepository.Update(team);

        // Create notification for the invited student
        string inviterName = "أحد أعضاء الفريق";
        if (team.LeaderId.HasValue)
        {
            var leader = await _studentRepository.GetByIdAsync(team.LeaderId.Value, cancellationToken);
            inviterName = leader?.Name ?? "قائد الفريق";
        }
        else if (team.Members.Any())
        {
            // Get first member's name as inviter
            var firstMember = team.Members.First();
            var member = await _studentRepository.GetByIdAsync(firstMember.StudentId, cancellationToken);
            inviterName = member?.Name ?? "أحد أعضاء الفريق";
        }

        var notification = Notification.Create(
            student.Id,
            UserType.Student,
            "دعوة للانضمام إلى فريق",
            $"تمت دعوتك للانضمام إلى فريق من قبل {inviterName}",
            NotificationType.TeamInvitation,
            team.Id,
            "Team"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(joinRequest.Id);
    }

    private async Task<Domain.Academic.Entities.Student?> FindStudentAsync(
        string? studentNumber,
        string? email,
        string? phoneNumber,
        CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(studentNumber))
        {
            return await _studentRepository.GetByStudentNumberAsync(studentNumber, cancellationToken);
        }

        if (!string.IsNullOrWhiteSpace(email))
        {
            var students = await _studentRepository.GetAllAsync(cancellationToken);
            return students.FirstOrDefault(s => s.Email.Equals(email, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(phoneNumber))
        {
            var students = await _studentRepository.GetAllAsync(cancellationToken);
            return students.FirstOrDefault(s => s.PhoneNumber == phoneNumber);
        }

        return null;
    }
}

