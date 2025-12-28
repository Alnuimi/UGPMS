using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetDeliverableById;

internal sealed class GetDeliverableByIdQueryHandler : IRequestHandler<GetDeliverableByIdQuery, Result<DeliverableDto>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetDeliverableByIdQueryHandler(
        IDeliverableRepository deliverableRepository,
        IUniversityStaffRepository staffRepository)
    {
        _deliverableRepository = deliverableRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<DeliverableDto>> Handle(GetDeliverableByIdQuery request, CancellationToken cancellationToken)
    {
        var deliverable = await _deliverableRepository.GetByIdAsync(request.Id, cancellationToken);
        if (deliverable == null)
        {
            return Result.Failure<DeliverableDto>(Error.NotFound(
                "Deliverable.NotFound",
                $"Deliverable with ID {request.Id} not found.",
                "The specified deliverable does not exist in the system."
            ));
        }

        // Get staff names for evaluations
        var staffIds = deliverable.Evaluations?.Select(e => e.EvaluatedBy).Distinct().ToList() ?? new List<Guid>();
        var staffNames = staffIds.Any() 
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var dto = new DeliverableDto
        {
            Id = deliverable.Id,
            ProjectId = deliverable.ProjectId,
            Title = deliverable.Title,
            Description = deliverable.Description,
            Type = deliverable.Type.Value,
            FileLink = deliverable.FileLink,
            SubmittedDate = deliverable.SubmittedDate,
            Evaluations = (deliverable.Evaluations ?? Enumerable.Empty<DeliverableEvaluation>()).Select(e => new DeliverableEvaluationDto
            {
                Id = e.Id,
                DeliverableId = e.DeliverableId,
                EvaluatedBy = e.EvaluatedBy,
                EvaluatedByName = staffNames.TryGetValue(e.EvaluatedBy, out var name) ? name : null!,
                Status = e.Status.Value,
                Score = e.Score,
                Comments = e.Comments,
                EvaluationDate = e.EvaluationDate
            }).ToList()
        };

        return Result.Success(dto);
    }
}

