using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;


namespace Sila.Application.Features.Projects.Teams.Commands.RemoveMember;

internal sealed class RemoveMemberCommandHandler : IRequestHandler<RemoveMemberCommand, Result<Unit>>

    
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RemoveMemberCommandHandler(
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
    public async Task<Result<Unit>> Handle(RemoveMemberCommand request, CancellationToken cancellationToken)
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

        // Authorization: Only the member themselves can leave the team
        if (request.RequestedByStudentId.HasValue && ((team.CreatorId.HasValue && team.CreatorId.Value != request.RequestedByStudentId.Value )
        || team.LeaderId.HasValue && team.LeaderId.Value != request.RequestedByStudentId.Value))
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "TeamRemoveMember.Unauthorized",
                "You can only remove other members from the team.",
                "Only the team creator or leader can remove other members from the team."
            ));
        }

        // Check if member exists in team
        var member = team.Members.FirstOrDefault(m => m.TeamId == request.TeamId && m.Id == request.MemberId );
        if (member == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "TeamMember.NotFound",
                $"Member with ID {request.MemberId} not found in the team.",
                "The specified member is not part of this team."
            ));
        }

        

        // Check if trying to remove the leader
        if (team.LeaderId.HasValue && team.LeaderId.Value == request.MemberId)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamRemoveMember.LeaderCannotRemove",
                "Team leader cannot remove himself from the team.",
                "The team leader must assign a new leader before removing himself from the team."
            ));
        }

        // Check if trying to remove the creator
        if (team.CreatorId.HasValue && team.CreatorId.Value == request.MemberId)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamRemoveMember.CreatorCannotRemove",
                "Team creator cannot remove himself from the team.",
                "The team creator is permanent and cannot remove himself from the team."
            ));
        }

        // استخدام Domain Method
        team.RemoveMember(member.Id);

        // Team متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // إزالة Child Entity مباشرة
        _teamRepository.RemoveMember(member);

        // Create notifications for remaining team members
        var leavingStudent = await _studentRepository.GetByIdAsync(member.StudentId, cancellationToken);
        var remainingMembers = team.Members.Where(m => m.StudentId != request.MemberId).ToList();

        foreach (var remainingMember in remainingMembers)
        {
            var memberUser = await _userRepository.GetByStudentIdAsync(remainingMember.StudentId, cancellationToken);
            if (memberUser != null)
            {
                var notification = Notification.Create(
                    memberUser.Id,
                    UserType.Student,
                    "إزالة عضو",
                    $"إزال {remainingMember.StudentId} من الفريق",
                    NotificationType.TeamMemberRemoved,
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