using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamByJoinLink;

public class GetTeamByJoinLinkQuery : IRequest<Result<TeamDto>>
{
    public string JoinLink { get; set; } = string.Empty;
}

