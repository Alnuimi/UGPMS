using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetDeliverableById;

internal sealed class GetDeliverableByIdQueryHandler : IRequestHandler<GetDeliverableByIdQuery, DeliverableDto>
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

    public async Task<DeliverableDto> Handle(GetDeliverableByIdQuery request, CancellationToken cancellationToken)
    {
        var deliverable = await _deliverableRepository.GetByIdAsync(request.Id, cancellationToken);
        if (deliverable == null)
        {
            throw new KeyNotFoundException($"Deliverable with ID {request.Id} not found.");
        }

        var staff = await _staffRepository.GetAllAsync(cancellationToken);

        return new DeliverableDto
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
                EvaluatedByName = staff.FirstOrDefault(s => s.Id == e.EvaluatedBy)?.Name,
                Score = e.Score,
                Comments = e.Comments,
                EvaluationDate = e.EvaluationDate
            }).ToList()
        };
    }
}

