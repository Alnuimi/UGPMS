using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetPendingTeamIncreaseRequests;

internal sealed class GetPendingTeamIncreaseRequestsQueryHandler : IRequestHandler<GetPendingTeamIncreaseRequestsQuery, Result<List<TeamIncreaseRequestDto>>>
{
    private readonly ITeamIncreaseRequestRepository _requestRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetPendingTeamIncreaseRequestsQueryHandler(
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

    public async Task<Result<List<TeamIncreaseRequestDto>>> Handle(GetPendingTeamIncreaseRequestsQuery request, CancellationToken cancellationToken)
    {
        var requests = await _requestRepository.GetPendingByDepartmentIdAsync(request.DepartmentId, cancellationToken);

        // Get all unique IDs
        var teamIds = requests.Select(r => r.TeamId).Distinct().ToList();
        var studentIds = requests.Select(r => r.RequestedBy).Distinct().ToList();

        // Get team names
        var teams = await _teamRepository.GetByIdsAsync(teamIds, cancellationToken);
        var teamNames = teams.ToDictionary(t => t.Id, t => (string?)null); // Team name not available in entity

        // Get student names
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = requests.Select(r =>
        {
            var requestedByName = studentNames.TryGetValue(r.RequestedBy, out var sName) ? sName : null;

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
                ApprovedBy = null,
                ApprovedByName = null,
                ApprovedAt = null,
                RejectedBy = null,
                RejectedByName = null,
                RejectedAt = null,
                RejectionReason = null,
                FinalCapacity = null,
                CreatedAt = r.CreatedAt,
                UpdatedAt = r.UpdatedAt
            };
        }).ToList();

        return Result.Success(result);
    }
}

