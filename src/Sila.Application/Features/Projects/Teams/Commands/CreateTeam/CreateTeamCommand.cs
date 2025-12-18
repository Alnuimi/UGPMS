using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeam;

public class CreateTeamCommand : IRequest<Guid>
{
    public Guid LeaderId { get; set; }
}

