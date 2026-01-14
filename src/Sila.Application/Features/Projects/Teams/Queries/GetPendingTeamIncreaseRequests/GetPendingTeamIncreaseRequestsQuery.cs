using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetPendingTeamIncreaseRequests;

public class GetPendingTeamIncreaseRequestsQuery : IRequest<Result<List<TeamIncreaseRequestDto>>>
{
    public Guid DepartmentId { get; set; }
}

