using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.AssignProposalToTeam;

public class AssignProposalToTeamCommand : IRequest<Result<Unit>>
{
    public Guid ProposalId { get; set; }
    public Guid TeamId { get; set; }
}

