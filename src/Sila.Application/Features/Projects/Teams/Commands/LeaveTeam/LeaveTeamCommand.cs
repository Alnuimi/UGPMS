using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;

public class LeaveTeamCommand : IRequest<Unit>
{
    public Guid TeamId { get; set; }
    public Guid MemberId { get; set; }
}

