using MediatR;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateTeamProposal;

public class CreateTeamProposalCommand : IRequest<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid ProposedByStudentId { get; set; }
}

