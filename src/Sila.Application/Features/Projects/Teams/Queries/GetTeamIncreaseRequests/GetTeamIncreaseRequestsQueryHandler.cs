using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamIncreaseRequests;

internal sealed class GetTeamIncreaseRequestsQueryHandler : IRequestHandler<GetTeamIncreaseRequestsQuery, Result<List<TeamIncreaseRequestDto>>>
{
    private readonly ITeamIncreaseRequestRepository _requestRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetTeamIncreaseRequestsQueryHandler(
        ITeamIncreaseRequestRepository requestRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _requestRepository = requestRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<List<TeamIncreaseRequestDto>>> Handle(GetTeamIncreaseRequestsQuery request, CancellationToken cancellationToken)
    {
        // Verify team exists
        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<List<TeamIncreaseRequestDto>>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        var requests = await _requestRepository.GetByTeamIdAsync(request.TeamId, cancellationToken);

        // Get all unique IDs
        var studentIds = requests.Select(r => r.RequestedBy).Distinct().ToList();
        var staffIds = requests
            .Where(r => r.ApprovedBy.HasValue || r.RejectedBy.HasValue)
            .SelectMany(r => new[] { r.ApprovedBy, r.RejectedBy })
            .Where(id => id.HasValue)
            .Select(id => id!.Value)
            .Distinct()
            .ToList();

        // Get names in batch
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = requests.Select(r =>
        {
            var requestedByName = studentNames.TryGetValue(r.RequestedBy, out var sName) ? sName : null;
            var approvedByName = r.ApprovedBy.HasValue && staffNames.TryGetValue(r.ApprovedBy.Value, out var aName) ? aName : null;
            var rejectedByName = r.RejectedBy.HasValue && staffNames.TryGetValue(r.RejectedBy.Value, out var rName) ? rName : null;

            return new TeamIncreaseRequestDto
            {
                Id = r.Id,
                TeamId = r.TeamId,
                TeamName = null, // Can be populated if needed
                RequestedBy = r.RequestedBy,
                RequestedByName = requestedByName,
                Reason = r.Reason,
                RequestedCapacity = r.RequestedCapacity,
                Status = r.Status.Value,
                ApprovedBy = r.ApprovedBy,
                ApprovedByName = approvedByName,
                ApprovedAt = r.ApprovedAt,
                RejectedBy = r.RejectedBy,
                RejectedByName = rejectedByName,
                RejectedAt = r.RejectedAt,
                RejectionReason = r.RejectionReason,
                FinalCapacity = r.FinalCapacity,
                CreatedAt = r.CreatedAt,
                UpdatedAt = r.UpdatedAt
            };
        }).ToList();

        return Result.Success(result);
    }
}

