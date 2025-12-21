using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.Teams.Commands.InviteMember;

internal sealed class InviteMemberCommandHandler : IRequestHandler<InviteMemberCommand, Guid>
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

    public async Task<Guid> Handle(InviteMemberCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with ID {request.TeamId} not found.");
        }

        // Find student by one of the provided identifiers
        var student = await FindStudentAsync(request.StudentNumber, request.Email, request.PhoneNumber, cancellationToken);
        if (student == null)
        {
            throw new KeyNotFoundException("Student not found with the provided information.");
        }

        // Check if student is already a member
        if (team.Members.Any(m => m.StudentId == student.Id))
        {
            throw new InvalidOperationException("Student is already a member of this team.");
        }

        // Check if student already has a pending invitation
        if (team.JoinRequests.Any(r => r.StudentId == student.Id && r.RequestType == JoinRequestType.ByInvitation && r.Status == RequestStatus.Pending))
        {
            throw new InvalidOperationException("Student already has a pending invitation for this team.");
        }

        // Create join request with invitation type
        var joinRequest = TeamJoinRequest.Create(team.Id, student.Id, JoinRequestType.ByInvitation);
        team.AddJoinRequest(joinRequest);

        _teamRepository.Update(team);

        // Create notification for the invited student
        var leader = await _studentRepository.GetByIdAsync(team.LeaderId, cancellationToken);
        var notification = Notification.Create(
            student.Id,
            UserType.Student,
            "دعوة للانضمام إلى فريق",
            $"تمت دعوتك للانضمام إلى فريق من قبل {leader?.Name ?? "قائد الفريق"}",
            NotificationType.TeamInvitation,
            team.Id,
            "Team"
        );

        await _notificationRepository.AddAsync(notification, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return joinRequest.Id;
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

