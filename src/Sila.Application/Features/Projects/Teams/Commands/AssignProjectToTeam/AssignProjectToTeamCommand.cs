using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;

public class AssignProjectToTeamCommand : IRequest<Result<Unit>>
{
    public Guid TeamId { get; set; }
    public Guid ProjectId { get; set; }
}

