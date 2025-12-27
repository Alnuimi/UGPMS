using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.SubmitDeliverable;

internal sealed class SubmitDeliverableCommandHandler : IRequestHandler<SubmitDeliverableCommand, Result<Guid>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<SubmitDeliverableCommandHandler> _logger;

    public SubmitDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IGraduationProjectRepository projectRepository,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        ILogger<SubmitDeliverableCommandHandler> logger)
    {
        _deliverableRepository = deliverableRepository;
        _projectRepository = projectRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Guid>> Handle(SubmitDeliverableCommand request, CancellationToken cancellationToken)
    {
        // Verify project exists (Business Logic validation) - use GetByIdWithDetailsAsync to ensure Supervisors collection is loaded
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Deliverable.Project.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                $"The specified graduation project does not exist in the system."
            ));
        }

        // Parse deliverable type (Business Logic validation - already validated by FluentValidation, but double-check)
        var deliverableType = DeliverableType.FromString(request.Type);
        if (deliverableType == null)
        {
            return Result.Failure<Guid>(Error.Validation(
                "Deliverable.Type.Invalid",
                $"Invalid deliverable type: {request.Type}",
                $"The deliverable type '{request.Type}' is not a valid value."
            ));
        }

        var deliverable = Deliverable.Create(
            request.ProjectId,
            request.Title,
            request.Description,
            deliverableType,
            request.FileLink);

        await _deliverableRepository.AddAsync(deliverable, cancellationToken);

        // Notify supervisor about the new deliverable
        if (project.Supervisors != null && project.Supervisors.Any())
        {
            // Get primary supervisor first, if not found, get first supervisor
            var primarySupervisor = project.Supervisors.FirstOrDefault(s => s.Role == SupervisorRole.Primary)
                ?? project.Supervisors.FirstOrDefault();
            
            if (primarySupervisor != null)
            {
                _logger.LogInformation("Found supervisor with StaffId {SupervisorStaffId} for project {ProjectId}", 
                    primarySupervisor.StaffId, request.ProjectId);
                
                var supervisorUserId = await _userRepository.GetUserIdByStaffIdAsync(primarySupervisor.StaffId, cancellationToken);
                
                if (supervisorUserId.HasValue)
                {
                    _logger.LogInformation("Sending notification to supervisor {SupervisorStaffId} (UserId: {SupervisorUserId}) for deliverable {DeliverableId} of project {ProjectId}", 
                        primarySupervisor.StaffId, supervisorUserId.Value, deliverable.Id, request.ProjectId);
                    
                    var supervisorNotification = Domain.Common.Entities.Notification.Create(
                        supervisorUserId.Value,
                        Domain.Common.ValueObjects.UserType.Staff,
                        "تسليم جديد للمراجعة",
                        $"تم تقديم تسليم جديد '{request.Title}' لمشروع '{project.Title.Value}' الذي تشرف عليه. يرجى مراجعته وتقييمه.",
                        Domain.Common.ValueObjects.NotificationType.Evaluation,
                        deliverable.Id,
                        "Deliverable"
                    );
                    await _notificationRepository.AddAsync(supervisorNotification, cancellationToken);
                    _logger.LogInformation("Notification created and added to repository for supervisor {SupervisorUserId}", supervisorUserId.Value);
                }
                else
                {
                    _logger.LogWarning("Could not find UserId for supervisor StaffId {SupervisorStaffId}. Notification not sent.", primarySupervisor.StaffId);
                }
            }
            else
            {
                _logger.LogWarning("No supervisor found in project {ProjectId} supervisors list", request.ProjectId);
            }
        }
        else
        {
            _logger.LogWarning("Project {ProjectId} has no supervisors. Notification not sent.", request.ProjectId);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(deliverable.Id);
    }
}

