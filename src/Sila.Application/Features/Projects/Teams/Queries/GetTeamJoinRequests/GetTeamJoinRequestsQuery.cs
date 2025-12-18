using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamJoinRequests;

public class GetTeamJoinRequestsQuery : IRequest<List<TeamJoinRequestDto>>
{
    public Guid TeamId { get; set; }
}

