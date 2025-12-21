using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetMyTeams;

public class GetMyTeamsQuery : IRequest<Result<List<TeamDto>>>
{
    public Guid StudentId { get; set; }
}

