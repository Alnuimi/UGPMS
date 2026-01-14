using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;

internal sealed class LeaveTeamCommandHandler : IRequestHandler<LeaveTeamCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public LeaveTeamCommandHandler(
        ITeamRepository teamRepository,
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(LeaveTeamCommand request, CancellationToken cancellationToken)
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

        // Authorization: Only the member themselves can leave the team
        if (request.RequestedByStudentId.HasValue && member.StudentId != request.RequestedByStudentId)
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "TeamLeave.Unauthorized",
                "You can only leave your own membership.",
                "Only the team member themselves can leave the team."
            ));
        }

        // Check if trying to remove the leader
        if (team.LeaderId.HasValue && team.LeaderId.Value == request.MemberId && team.Members.Count != 1)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamLeave.LeaderCannotLeave",
                "Team leader cannot leave the team.",
                "The team leader must transfer leadership before leaving the team."
            ));
        }

        // Check if trying to remove the creator
        if (team.CreatorId.HasValue && team.CreatorId.Value == request.MemberId &&  team.Members.Count != 1)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "TeamLeave.CreatorCannotLeave",
                "Team creator cannot leave the team.",
                "The team creator is permanent and cannot leave the team."
            ));
        }

        // استخدام Domain Method
        if ((team.Members.Count - 1) == 0)
        {
            
           var project = await _projectRepository.GetProjectByTeamIdAsync(request.TeamId, cancellationToken);
           if (project != null)
           {
               return Result.Failure<Unit>(Error.BusinessRule(
                   "TeamLeave.TeamHaveProject",
                   "You can not remove or leve team where have a project..",
                   "You can not remove or leve team where have a project.."
               ));
           }
           _teamRepository.Delete(team);
            
        }
        else
        {
            team.LeaveTeam(member.Id);

            // Team متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
            // إزالة Child Entity مباشرة
            _teamRepository.RemoveMember(member);
        }
        // Create notifications for remaining team members
        // var leavingStudent = await _studentRepository.GetByIdAsync(member.StudentId, cancellationToken);
        // var remainingMembers = team.Members.Where(m => m.StudentId != request.MemberId).ToList();

        // foreach (var remainingMember in remainingMembers)
        // {
        //     var memberUser = await _userRepository.GetByStudentIdAsync(remainingMember.StudentId, cancellationToken);
        //     if (memberUser != null)
        //     {
        //         var notification = Notification.Create(
        //             memberUser.Id,
        //             UserType.Student,
        //             "مغادرة عضو",
        //             $"غادر {leavingStudent?.Name ?? "عضو"} الفريق",
        //             NotificationType.TeamMemberLeft,
        //             team.Id,
        //             "Team"
        //         );
        //         await _notificationRepository.AddAsync(notification, cancellationToken);
        //     }
        // }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

