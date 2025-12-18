using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamById;

public class GetTeamByIdQuery : IRequest<TeamDto>
{
    public Guid Id { get; set; }
}

