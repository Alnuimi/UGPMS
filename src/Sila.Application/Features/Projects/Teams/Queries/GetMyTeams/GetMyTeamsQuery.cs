using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;

namespace Sila.Application.Features.Projects.Teams.Queries.GetMyTeams;

public class GetMyTeamsQuery : IRequest<List<TeamDto>>
{
    public Guid StudentId { get; set; }
}

