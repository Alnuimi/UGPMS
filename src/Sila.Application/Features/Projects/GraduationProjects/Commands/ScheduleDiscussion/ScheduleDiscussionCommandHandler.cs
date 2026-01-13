using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ScheduleDiscussion;

internal sealed class ScheduleDiscussionCommandHandler : IRequestHandler<ScheduleDiscussionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ScheduleDiscussionCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUniversityStaffRepository staffRepository,
        IDeliverableRepository deliverableRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _staffRepository = staffRepository;
        _deliverableRepository = deliverableRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ScheduleDiscussionCommand request, CancellationToken cancellationToken)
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

        var deliverableNotEvaluation = await _deliverableRepository.GetByProjectIdIfNoEvaluationsAsync(request.ProjectId, cancellationToken);
        if(deliverableNotEvaluation is not null)
        {
             return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.DeliverableNotEvaluation",
                $"Project with ID {request.ProjectId} it have deliverable not evaluation.",
                "The specified graduation project it have deliverable not evaluation."
            ));
        }

        // Validate chairperson exists
        var chairperson = await _staffRepository.GetByIdAsync(request.ChairpersonId, cancellationToken);
        if (chairperson == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "UniversityStaff.NotFound",
                $"Staff member with ID {request.ChairpersonId} not found.",
                "The specified chairperson does not exist in the system."
            ));
        }

        // Validate all members exist
        foreach (var memberId in request.MemberIds)
        {
            var member = await _staffRepository.GetByIdAsync(memberId, cancellationToken);
            if (member == null)
            {
                return Result.Failure<Unit>(Error.NotFound(
                    "UniversityStaff.NotFound",
                    $"Staff member with ID {memberId} not found.",
                    "One or more committee members do not exist in the system."
                ));
            }
        }

        // Schedule discussion using domain method
        try
        {
            // استخدام Domain Method
            project.ScheduleDiscussion(request.DiscussionDate, request.ChairpersonId, request.MemberIds);

            // Project متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
            // تحديث أو إضافة DiscussionCommittee
            var committee = project.DiscussionCommittees.FirstOrDefault();
            if (committee != null)
            {
                // إذا كانت موجودة، حدثها
                _projectRepository.UpdateDiscussionCommittee(committee);
            }
            else
            {
                // إذا كانت جديدة، أضفها
                var newCommittee = project.DiscussionCommittees.FirstOrDefault();
                if (newCommittee != null)
                {
                    await _projectRepository.AddDiscussionCommitteeAsync(newCommittee, cancellationToken);
                }
            }

            // Notify team members about scheduled discussion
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
                            "تحديد موعد المناقشة",
                            $"تم تحديد موعد مناقشة مشروع '{project.Title.Value}' في {request.DiscussionDate:yyyy-MM-dd HH:mm}.",
                            Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                            project.Id,
                            "GraduationProject"
                        );
                        await _notificationRepository.AddAsync(notification, cancellationToken);
                    }
                }
            }

            // Notify committee members
            var allCommitteeMembers = new List<Guid> { request.ChairpersonId };
            allCommitteeMembers.AddRange(request.MemberIds);

            foreach (var memberId in allCommitteeMembers)
            {
                var notification = Domain.Common.Entities.Notification.Create(
                    memberId,
                    Domain.Common.ValueObjects.UserType.Staff,
                    "تحديد موعد المناقشة",
                    $"تم تكليفك في لجنة مناقشة مشروع '{project.Title.Value}' في {request.DiscussionDate:yyyy-MM-dd HH:mm}.",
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
                "ScheduleDiscussion.InvalidDate",
                ex.Message,
                "Please provide a valid discussion date in the future."
            ));
        }
        catch (InvalidOperationException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ScheduleDiscussion.InvalidStatus",
                ex.Message,
                "The project must be in progress or defended status to schedule a discussion."
            ));
        }
        catch(Exception ex)
        {
            throw;
        }
    }
}

