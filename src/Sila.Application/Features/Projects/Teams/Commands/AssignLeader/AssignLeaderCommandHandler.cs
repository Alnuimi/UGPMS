using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignLeader;

internal sealed class AssignLeaderCommandHandler : IRequestHandler<AssignLeaderCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignLeaderCommandHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(AssignLeaderCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Authorization: Only creator or current leader can assign a new leader
        if (request.RequestedByStudentId.HasValue && !team.CanAssignLeader(request.RequestedByStudentId.Value))
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "TeamAssignLeader.Unauthorized",
                "Only the team creator or current leader can assign a new leader.",
                "You do not have permission to assign a team leader."
            ));
        }

        // Check if student is a member of the team
        if (!team.Members.Any(m => m.StudentId == request.StudentId))
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "Team.StudentNotMember",
                "Student is not a member of this team.",
                "The student must be a member of the team before being assigned as leader."
            ));
        }

        // Save previous leader ID before assigning new leader
        var previousLeaderId = team.LeaderId;

        // استخدام Domain Method (يعدل Member roles)
        team.AssignLeader(request.StudentId);

        // Team متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // تحديث Members المتأثرين (الـ Leader السابق والجديد)
        foreach (var member in team.Members.Where(m => 
            (previousLeaderId.HasValue && m.StudentId == previousLeaderId.Value) || 
            m.StudentId == request.StudentId))
        {
            _teamRepository.UpdateMember(member);
        }

        // Create notifications
        var newLeader = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        var newLeaderUser = await _userRepository.GetByStudentIdAsync(request.StudentId, cancellationToken);

        // Notify new leader
        if (newLeaderUser != null)
        {
            var notification = Notification.Create(
                newLeaderUser.Id,
                UserType.Student,
                "تم تعيينك قائداً",
                $"تم تعيينك قائداً للفريق",
                NotificationType.TeamLeaderAssigned,
                team.Id,
                "Team"
            );
            await _notificationRepository.AddAsync(notification, cancellationToken);
        }

        // Notify previous leader if exists
        if (previousLeaderId.HasValue && previousLeaderId.Value != request.StudentId)
        {
            var previousLeaderUser = await _userRepository.GetByStudentIdAsync(previousLeaderId.Value, cancellationToken);
            if (previousLeaderUser != null)
            {
                var notification = Notification.Create(
                    previousLeaderUser.Id,
                    UserType.Student,
                    "تم تغيير قائد الفريق",
                    $"تم تعيين {newLeader?.Name ?? "عضو جديد"} قائداً للفريق",
                    NotificationType.TeamLeaderChanged,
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

