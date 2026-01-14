using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamIncreaseRequests;

public class GetTeamIncreaseRequestsQuery : IRequest<Result<List<TeamIncreaseRequestDto>>>
{
    public Guid TeamId { get; set; }
}

