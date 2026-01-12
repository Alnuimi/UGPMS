using MediatR;
using Sila.Application.Common.Clock;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeDiscussion;

internal sealed class ChangeDiscussionCommandHandler : IRequestHandler<ChangeDiscussionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IRoomRepository _roomRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IDateTimeProvider _dateTimeProvider;

    public ChangeDiscussionCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUniversityStaffRepository staffRepository,
        IRoomRepository roomRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        IDateTimeProvider dateTimeProvider)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _staffRepository = staffRepository;
        _roomRepository = roomRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _dateTimeProvider = dateTimeProvider;
    }

    public async Task<Result<Unit>> Handle(ChangeDiscussionCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        var committee = project.DiscussionCommittees.FirstOrDefault(c => c.Id == request.DiscussionId);
        if (committee == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "DiscussionCommittee.NotFound",
                $"Discussion committee with ID {request.DiscussionId} not found.",
                "The specified discussion committee does not exist for this project."
            ));
        }

        // Check if change requires approval
        if (!committee.CanBeChangedWithoutApproval())
        {
            return Result.Failure<Unit>(Error.Validation(
                "ChangeDiscussion.RequiresApproval",
                "Changing the discussion within 7 days requires department head approval and a reason.",
                "Please provide a reason and ensure you have approval from the department head."
            ));
        }
        
        //  var daysUntil = (committee.ScheduledDate - DateTime.UtcNow).TotalDays;
        // Validate new room if provided
        if (request.NewRoomId.HasValue)
        {
            var room = await _roomRepository.GetByIdAsync(request.NewRoomId.Value, cancellationToken);
            if (room == null)
            {
                return Result.Failure<Unit>(Error.NotFound(
                    "Room.NotFound",
                    $"Room with ID {request.NewRoomId.Value} not found.",
                    "The specified room does not exist in the system."
                ));
            }

            var discussionDate = request.NewDate ?? committee.ScheduledDate;
            if (discussionDate.HasValue)
            {
                var isRoomAvailable = await _roomRepository.IsRoomAvailableAsync(
                    request.NewRoomId.Value,
                    discussionDate.Value,
                    cancellationToken);

                if (!isRoomAvailable)
                {
                    return Result.Failure<Unit>(Error.Validation(
                        "Room.NotAvailable",
                        "The selected room is not available at the specified date and time.",
                        "Please select a different room or time."
                    ));
                }
            }
        }

        // Validate new chairperson if provided
        if (request.NewChairpersonId.HasValue)
        {
            var chairperson = await _staffRepository.GetByIdAsync(request.NewChairpersonId.Value, cancellationToken);
            if (chairperson == null)
            {
                return Result.Failure<Unit>(Error.NotFound(
                    "UniversityStaff.NotFound",
                    $"Staff member with ID {request.NewChairpersonId.Value} not found.",
                    "The specified chairperson does not exist in the system."
                ));
            }
        }

        // Validate new members if provided
        if (request.NewMemberIds != null && request.NewMemberIds.Any())
        {
            foreach (var memberId in request.NewMemberIds)
            {
                var member = await _staffRepository.GetByIdAsync(memberId, cancellationToken);
                if (member == null)
                {
                    return Result.Failure<Unit>(Error.NotFound(
                        "UniversityStaff.NotFoundMember",
                        $"Staff member with ID {memberId} not found.",
                        "One or more committee members do not exist in the system."
                    ));
                }
            }
        }

        try
        {
            project.ChangeDiscussion(
                request.DiscussionId,
                request.ChangedBy,
                request.NewDate,
                request.NewChairpersonId,
                request.NewMemberIds,
                request.NewRoomId,
                request.Reason);

            _projectRepository.Update(project);

            // Notify team members
            if (project.TeamId.HasValue)
            {
                var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
                if (team != null)
                {
                    foreach (var member in team.Members)
                    {
                        var notification = Domain.Common.Entities.Notification.Create(
                            member.StudentId,
                            Domain.Common.ValueObjects.UserType.Student,
                            "تغيير موعد المناقشة",
                            $"تم تغيير موعد مناقشة مشروع '{project.Title.Value}'.",
                            Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                            project.Id,
                            "GraduationProject"
                        );
                        await _notificationRepository.AddAsync(notification, cancellationToken);
                    }
                }
            }

            // Notify committee members
            var allCommitteeMembers = new List<Guid> { committee.ChairpersonId };
            allCommitteeMembers.AddRange(committee.MemberIds);

            foreach (var memberId in allCommitteeMembers)
            {
                var notification = Domain.Common.Entities.Notification.Create(
                    memberId,
                    Domain.Common.ValueObjects.UserType.Staff,
                    "تغيير موعد المناقشة",
                    $"تم تغيير موعد مناقشة مشروع '{project.Title.Value}'.",
                    Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                    project.Id,
                    "GraduationProject"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
            }

            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return Result.Success(Unit.Value);
        }
        catch (ArgumentException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ChangeDiscussion.InvalidInput",
                ex.Message,
                "Please provide valid discussion change details."
            ));
        }
        catch (InvalidOperationException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ChangeDiscussion.InvalidStatus",
                ex.Message,
                "The discussion cannot be changed in its current status."
            ));
        }
        catch(Exception ex)
        {
            
            throw;
        }
    }
}

