using MediatR;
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

    public SubmitDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork)
    {
        _deliverableRepository = deliverableRepository;
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(SubmitDeliverableCommand request, CancellationToken cancellationToken)
    {
        // Verify project exists (Business Logic validation)
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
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
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(deliverable.Id);
    }
}

