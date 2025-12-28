using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.SubmitDeliverable;

internal sealed class SubmitDeliverableCommandHandler : IRequestHandler<SubmitDeliverableCommand, Result<Guid>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<SubmitDeliverableCommandHandler> _logger;

    public SubmitDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork,
        ILogger<SubmitDeliverableCommandHandler> logger)
    {
        _deliverableRepository = deliverableRepository;
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Guid>> Handle(SubmitDeliverableCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Processing deliverable submission for project {ProjectId} with title '{Title}'",
            request.ProjectId,
            request.Title);

        // Verify project exists
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Deliverable.Project.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                $"The specified graduation project does not exist in the system."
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

        // Create deliverable - Domain Event (DeliverableSubmittedEvent) is raised automatically
        var deliverable = Deliverable.Create(
            request.ProjectId,
            request.Title,
            request.Description,
            deliverableType,
            request.FileLink);

        await _deliverableRepository.AddAsync(deliverable, cancellationToken);

        // Save changes - Domain Events will be processed by Outbox
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Successfully submitted deliverable {DeliverableId} for project {ProjectId}",
            deliverable.Id,
            request.ProjectId);

        return Result.Success(deliverable.Id);
    }
}
