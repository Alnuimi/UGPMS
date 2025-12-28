using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetProjectDeliverables;

internal sealed class GetProjectDeliverablesQueryHandler : IRequestHandler<GetProjectDeliverablesQuery, Result<List<DeliverableDto>>>
{
    private readonly IDeliverableRepository _deliverableRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetProjectDeliverablesQueryHandler(
        IDeliverableRepository deliverableRepository,
        IGraduationProjectRepository projectRepository,
        IUniversityStaffRepository staffRepository)
    {
        _deliverableRepository = deliverableRepository;
        _projectRepository = projectRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<List<DeliverableDto>>> Handle(GetProjectDeliverablesQuery request, CancellationToken cancellationToken)
    {
        // Verify project exists
        if (!await _projectRepository.ExistsAsync(request.ProjectId, cancellationToken))
        {
            return Result.Failure<List<DeliverableDto>>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        var deliverables = await _deliverableRepository.GetByProjectIdAsync(request.ProjectId, cancellationToken);

        // Get all unique staff IDs from all evaluations
        var staffIds = deliverables
            .SelectMany(d => d.Evaluations ?? Enumerable.Empty<DeliverableEvaluation>())
            .Select(e => e.EvaluatedBy)
            .Distinct()
            .ToList();

        // Get staff names in a single query
        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = deliverables.Select(d => new DeliverableDto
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
                EvaluatedByName = staffNames.TryGetValue(e.EvaluatedBy, out var name) ? name : null!,
                Status = e.Status.Value,
                Score = e.Score,
                Comments = e.Comments,
                EvaluationDate = e.EvaluationDate
            }).ToList()
        }).ToList();

        return Result.Success(result);
    }
}

