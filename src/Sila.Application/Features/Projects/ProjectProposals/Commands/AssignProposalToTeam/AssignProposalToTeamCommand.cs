using MediatR;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.AssignProposalToTeam;

public class AssignProposalToTeamCommand : IRequest<Unit>
{
    public Guid ProposalId { get; set; }
    public Guid TeamId { get; set; }
}

