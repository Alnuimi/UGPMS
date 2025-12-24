using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.EvaluateDeliverable;

internal sealed class EvaluateDeliverableCommandHandler : IRequestHandler<EvaluateDeliverableCommand, Result<Guid>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUnitOfWork _unitOfWork;

    public EvaluateDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IUniversityStaffRepository staffRepository,
        IUnitOfWork unitOfWork)
    {
        _deliverableRepository = deliverableRepository;
        _staffRepository = staffRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(EvaluateDeliverableCommand request, CancellationToken cancellationToken)
    {
        var deliverable = await _deliverableRepository.GetByIdWithDetailsAsync(request.DeliverableId, cancellationToken);
        if (deliverable == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Deliverable.NotFound",
                $"Deliverable with ID {request.DeliverableId} not found.",
                "The specified deliverable does not exist in the system."
            ));
        }

        // Verify staff exists
        if (!await _staffRepository.ExistsAsync(request.EvaluatedByStaffId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.NotFound(
                "DeliverableEvaluation.Staff.NotFound",
                $"Staff with ID {request.EvaluatedByStaffId} not found.",
                "The specified staff member does not exist in the system."
            ));
        }

        var evaluation = DeliverableEvaluation.Create(
            request.DeliverableId,
            request.EvaluatedByStaffId,
            request.Score,
            request.Comments);

        // استخدام Domain Method
        deliverable.AddEvaluation(evaluation);

        // Deliverable متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // إضافة Child Entity مباشرة
        await _deliverableRepository.AddEvaluationAsync(evaluation, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(evaluation.Id);
    }
}

