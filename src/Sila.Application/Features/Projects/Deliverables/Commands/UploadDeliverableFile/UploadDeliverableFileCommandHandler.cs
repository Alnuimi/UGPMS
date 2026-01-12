using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;
using SupervisorRole = Sila.Domain.Projects.Entities.SupervisorRole;

namespace Sila.Application.Features.Projects.Deliverables.Commands.UploadDeliverableFile;

internal sealed class UploadDeliverableFileCommandHandler : IRequestHandler<UploadDeliverableFileCommand, Result<Guid>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IFileStorageService _fileStorageService;
    private readonly IUserRepository _userRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<UploadDeliverableFileCommandHandler> _logger;

    public UploadDeliverableFileCommandHandler(
        IDeliverableRepository deliverableRepository,
        IGraduationProjectRepository projectRepository,
        IFileStorageService fileStorageService,
        IUserRepository userRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        ILogger<UploadDeliverableFileCommandHandler> logger)
    {
        _deliverableRepository = deliverableRepository;
        _projectRepository = projectRepository;
        _fileStorageService = fileStorageService;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Guid>> Handle(UploadDeliverableFileCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Starting upload deliverable file command. ProjectId: {ProjectId}, FileName: {FileName}, FileSize: {FileSize}", 
            request.ProjectId, request.FileName, request.FileSize);
        
        // Verify project exists - use GetByIdWithDetailsAsync to ensure Supervisors collection is loaded
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Deliverable.Project.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                $"The specified graduation project does not exist in the system."
            ));
        }

        // Verify project is in correct status
         if (project.Status != ProjectStatus.InProgress && project.Status != ProjectStatus.ScheduledForDiscussion && project.Status != ProjectStatus.Completed)
        {
            return Result.Failure<Guid>(Error.Validation(
                "Deliverable.Project.InvalidStatus",
                $"Cannot submit deliverable for project with status {project.Status.Value}",
                $"Project must be in 'InProgress' or 'Completed' status to submit deliverables."
            ));
        }

        // Parse deliverable type
        var deliverableType = DeliverableType.FromString(request.Type);
        if (deliverableType == null)
        {
            return Result.Failure<Guid>(Error.Validation(
                "Deliverable.Type.Invalid",
                $"Invalid deliverable type: {request.Type}",
                $"The deliverable type '{request.Type}' is not a valid value."
            ));
        }

        // Create deliverable entity first to get ID
        // We'll use a temporary file URL that will be updated after file upload
        var tempFileUrl = "temp";
        var deliverable = Deliverable.Create(
            request.ProjectId,
            request.Title,
            request.Description,
            deliverableType,
            tempFileUrl);

        await _deliverableRepository.AddAsync(deliverable, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken); // Save to get the ID

        // Generate folder path: projects/{projectId}/deliverables/{deliverableId}/
        var folderPath = $"projects/{request.ProjectId}/deliverables/{deliverable.Id}";

        // Generate file name: {projectId}_{deliverableId}_{originalFileName}
        var originalFileName = request.FileName;
        var fileExtension = Path.GetExtension(originalFileName);
        var fileNameWithoutExt = Path.GetFileNameWithoutExtension(originalFileName);
        var finalFileName = $"{request.ProjectId}_{deliverable.Id}_{fileNameWithoutExt}{fileExtension}";

        // Upload file
        string fileRelativePath;
        try
        {
            _logger.LogInformation("Uploading file: {FileName} ({Size} bytes) for project {ProjectId}, deliverable {DeliverableId}", 
                request.FileName, request.FileSize, request.ProjectId, deliverable.Id);

            fileRelativePath = await _fileStorageService.UploadFileAsync(
                request.FileStream,
                finalFileName,
                folderPath,
                cancellationToken);

            _logger.LogInformation("File uploaded successfully: {FilePath}", fileRelativePath);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading file for project {ProjectId}, deliverable {DeliverableId}", request.ProjectId, deliverable.Id);
            
            // Rollback: delete the deliverable if file upload failed
            _deliverableRepository.Delete(deliverable);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            
            return Result.Failure<Guid>(Error.Internal(
                "Deliverable.File.UploadFailed",
                "Failed to upload file",
                $"An error occurred while uploading the file: {ex.Message}"
            ));
        }

        // Get full file URL and update deliverable
        var fileUrl = _fileStorageService.GetFileUrl(fileRelativePath);
        deliverable.UpdateFileLink(fileUrl);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Notify supervisor about the new deliverable
        _logger.LogInformation("Checking for supervisors in project {ProjectId}. Supervisors count: {Count}", 
            request.ProjectId, project.Supervisors?.Count() ?? 0);
        
        if (project.Supervisors != null && project.Supervisors.Any())
        {
            _logger.LogInformation("Project has {Count} supervisor(s). Looking for primary supervisor...", project.Supervisors.Count());
            
            var primarySupervisor = project.Supervisors.FirstOrDefault(s => s.Role == SupervisorRole.Primary)
                ?? project.Supervisors.FirstOrDefault();
            
            if (primarySupervisor != null)
            {
                _logger.LogInformation("Found supervisor with StaffId {SupervisorStaffId}, Role: {Role} for project {ProjectId}", 
                    primarySupervisor.StaffId, primarySupervisor.Role, request.ProjectId);
                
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
                    _logger.LogInformation("Notification created and added to repository for supervisor {SupervisorUserId}. Notification ID: {NotificationId}", 
                        supervisorUserId.Value, supervisorNotification.Id);
                }
                else
                {
                    _logger.LogWarning("Could not find UserId for supervisor StaffId {SupervisorStaffId}. Notification not sent.", primarySupervisor.StaffId);
                }
            }
            else
            {
                _logger.LogWarning("No supervisor found in project {ProjectId} supervisors list (even though list is not empty)", request.ProjectId);
            }
        }
        else
        {
            _logger.LogWarning("Project {ProjectId} has no supervisors (Supervisors is null or empty). Notification not sent.", request.ProjectId);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Deliverable created successfully with ID: {DeliverableId}", deliverable.Id);

        return Result.Success(deliverable.Id);
    }
}
