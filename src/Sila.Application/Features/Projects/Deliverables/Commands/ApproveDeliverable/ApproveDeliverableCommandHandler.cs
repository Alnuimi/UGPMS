using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.ApproveDeliverable;

internal sealed class ApproveDeliverableCommandHandler : IRequestHandler<ApproveDeliverableCommand, Result<Guid>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ApproveDeliverableCommandHandler> _logger;

    public ApproveDeliverableCommandHandler(
        IDeliverableRepository deliverableRepository,
        IUniversityStaffRepository staffRepository,
        IUnitOfWork unitOfWork,
        ILogger<ApproveDeliverableCommandHandler> logger)
    {
        _deliverableRepository = deliverableRepository;
        _staffRepository = staffRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Guid>> Handle(ApproveDeliverableCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Processing approval for deliverable {DeliverableId} with score {Score}",
            request.DeliverableId,
            request.Score);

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
        var evaluation = deliverable.Evaluate(
            request.EvaluatedByStaffId,
            request.Score,
            request.Comments);

        // Add evaluation to DbContext for tracking
        await _deliverableRepository.AddEvaluationAsync(evaluation, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Successfully approved deliverable {DeliverableId}. Evaluation ID: {EvaluationId}",
            request.DeliverableId,
            evaluation.Id);

        return Result.Success(evaluation.Id);
    }
}

