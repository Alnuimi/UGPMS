using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;

public class AssignProjectToTeamCommand : IRequest<Unit>
{
    public Guid TeamId { get; set; }
    public Guid ProjectId { get; set; }
}

