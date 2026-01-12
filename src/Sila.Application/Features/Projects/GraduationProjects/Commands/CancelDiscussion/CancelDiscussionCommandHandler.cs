using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CancelDiscussion;

internal sealed class CancelDiscussionCommandHandler : IRequestHandler<CancelDiscussionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CancelDiscussionCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(CancelDiscussionCommand request, CancellationToken cancellationToken)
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

        // Check if cancellation requires approval
        if (!committee.CanBeCancelledWithoutApproval() && string.IsNullOrWhiteSpace(request.Reason))
        {
            return Result.Failure<Unit>(Error.Validation(
                "CancelDiscussion.RequiresApproval",
                "Cancelling the discussion within 14 days requires department head approval and a reason.",
                "Please provide a reason and ensure you have approval from the department head."
            ));
        }

        try
        {
            project.CancelDiscussion(request.DiscussionId, request.CancelledBy, request.Reason);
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
                            "إلغاء موعد المناقشة",
                            $"تم إلغاء موعد مناقشة مشروع '{project.Title.Value}'." + 
                            (string.IsNullOrWhiteSpace(request.Reason) ? "" : $" السبب: {request.Reason}"),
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
                    "إلغاء موعد المناقشة",
                    $"تم إلغاء موعد مناقشة مشروع '{project.Title.Value}'." +
                    (string.IsNullOrWhiteSpace(request.Reason) ? "" : $" السبب: {request.Reason}"),
                    Domain.Common.ValueObjects.NotificationType.DiscussionScheduled,
                    project.Id,
                    "GraduationProject"
                );
                await _notificationRepository.AddAsync(notification, cancellationToken);
            }

            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return Result.Success(Unit.Value);
        }
        catch (InvalidOperationException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "CancelDiscussion.InvalidStatus",
                ex.Message,
                "The discussion cannot be cancelled in its current status."
            ));
        }
        catch(Exception ex)
        {
            throw;
        }
    }
}

