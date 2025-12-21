using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Deliverables.Commands.EvaluateDeliverable;

internal sealed class EvaluateDeliverableCommandHandler : IRequestHandler<EvaluateDeliverableCommand, Guid>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUnitOfWork _unitOfWork;

    public EvaluateDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IUnitOfWork unitOfWork)
    {
        _deliverableRepository = deliverableRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(EvaluateDeliverableCommand request, CancellationToken cancellationToken)
    {
        var deliverable = await _deliverableRepository.GetByIdAsync(request.DeliverableId, cancellationToken);
        if (deliverable == null)
        {
            throw new KeyNotFoundException($"Deliverable with ID {request.DeliverableId} not found.");
        }

        var evaluation = DeliverableEvaluation.Create(
            request.DeliverableId,
            request.EvaluatedByStaffId,
            request.Score,
            request.Comments);

        deliverable.AddEvaluation(evaluation);
        _deliverableRepository.Update(deliverable);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return evaluation.Id;
    }
}

