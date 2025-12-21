using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.UpdateDeliverable;

internal sealed class UpdateDeliverableCommandHandler : IRequestHandler<UpdateDeliverableCommand, Result<Unit>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IUnitOfWork unitOfWork)
    {
        _deliverableRepository = deliverableRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(UpdateDeliverableCommand request, CancellationToken cancellationToken)
    {
        var deliverable = await _deliverableRepository.GetByIdAsync(request.Id, cancellationToken);
        if (deliverable == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Deliverable.NotFound",
                $"Deliverable with ID {request.Id} not found.",
                "The specified deliverable does not exist in the system."
            ));
        }

        deliverable.UpdateTitle(request.Title);
        deliverable.UpdateDescription(request.Description);
        deliverable.UpdateFileLink(request.FileLink);

        _deliverableRepository.Update(deliverable);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

