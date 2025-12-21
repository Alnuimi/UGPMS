using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamById;

public class GetTeamByIdQuery : IRequest<Result<TeamDto>>
{
    public Guid Id { get; set; }
}

