using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.RejectDeliverable;

internal sealed class RejectDeliverableCommandHandler : IRequestHandler<RejectDeliverableCommand, Result<Guid>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<RejectDeliverableCommandHandler> _logger;

    public RejectDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IUniversityStaffRepository staffRepository,
        IUnitOfWork unitOfWork,
        ILogger<RejectDeliverableCommandHandler> logger)
    {
        _deliverableRepository = deliverableRepository;
        _staffRepository = staffRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Guid>> Handle(RejectDeliverableCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Processing rejection for deliverable {DeliverableId}",
            request.DeliverableId);

        var deliverable = await _deliverableRepository.GetByIdWithDetailsAsync(request.DeliverableId, cancellationToken);
        if (deliverable == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Deliverable.NotFound",
                $"التسليم غير موجود",
                "التسليم المحدد غير موجود في النظام"
            ));
        }

        if (!await _staffRepository.ExistsAsync(request.EvaluatedByStaffId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Staff.NotFound",
                $"المقيّم غير موجود",
                "عضو هيئة التدريس المحدد غير موجود في النظام"
            ));
        }

        // Use domain method - raises DeliverableEvaluatedEvent
        var evaluation = deliverable.Reject(
            request.EvaluatedByStaffId,
            request.Comments);

        // Add evaluation to DbContext for tracking
        await _deliverableRepository.AddEvaluationAsync(evaluation, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Successfully rejected deliverable {DeliverableId}. Evaluation ID: {EvaluationId}",
            request.DeliverableId,
            evaluation.Id);

        return Result.Success(evaluation.Id);
    }
}

