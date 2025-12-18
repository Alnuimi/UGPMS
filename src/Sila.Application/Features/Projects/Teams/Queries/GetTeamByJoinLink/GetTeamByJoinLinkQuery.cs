using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamByJoinLink;

public class GetTeamByJoinLinkQuery : IRequest<TeamDto>
{
    public string JoinLink { get; set; } = string.Empty;
}

