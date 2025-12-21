using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetProjectDeliverables;

internal sealed class GetProjectDeliverablesQueryHandler : IRequestHandler<GetProjectDeliverablesQuery, List<DeliverableDto>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetProjectDeliverablesQueryHandler(
        IDeliverableRepository deliverableRepository,
        IUniversityStaffRepository staffRepository)
    {
        _deliverableRepository = deliverableRepository;
        _staffRepository = staffRepository;
    }

    public async Task<List<DeliverableDto>> Handle(GetProjectDeliverablesQuery request, CancellationToken cancellationToken)
    {
        var deliverables = await _deliverableRepository.GetByProjectIdAsync(request.ProjectId, cancellationToken);
        var staff = await _staffRepository.GetAllAsync(cancellationToken);

        return deliverables.Select(d => new DeliverableDto
        {
            Id = d.Id,
            ProjectId = d.ProjectId,
            Title = d.Title,
            Description = d.Description,
            Type = d.Type.Value,
            FileLink = d.FileLink,
            SubmittedDate = d.SubmittedDate,
            Evaluations = (d.Evaluations ?? Enumerable.Empty<DeliverableEvaluation>()).Select(e => new DeliverableEvaluationDto
            {
                Id = e.Id,
                DeliverableId = e.DeliverableId,
                EvaluatedBy = e.EvaluatedBy,
                EvaluatedByName = staff.FirstOrDefault(s => s.Id == e.EvaluatedBy)?.Name,
                Score = e.Score,
                Comments = e.Comments,
                EvaluationDate = e.EvaluationDate
            }).ToList()
        }).ToList();
    }
}

