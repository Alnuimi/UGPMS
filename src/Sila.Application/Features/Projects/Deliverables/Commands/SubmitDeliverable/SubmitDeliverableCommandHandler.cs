using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.Deliverables.Commands.SubmitDeliverable;

public class SubmitDeliverableCommandHandler : IRequestHandler<SubmitDeliverableCommand, Guid>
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

    public async Task<Guid> Handle(SubmitDeliverableCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            throw new KeyNotFoundException($"Project with ID {request.ProjectId} not found.");
        }

        var deliverableType = DeliverableType.FromString(request.Type);
        var deliverable = Deliverable.Create(
            request.ProjectId,
            request.Title,
            request.Description,
            deliverableType,
            request.FileLink);

        await _deliverableRepository.AddAsync(deliverable, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return deliverable.Id;
    }
}

