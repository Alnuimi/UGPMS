using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamJoinRequests;

public class GetTeamJoinRequestsQuery : IRequest<Result<List<TeamJoinRequestDto>>>
{
    public Guid TeamId { get; set; }
}

