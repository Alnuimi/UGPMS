using MediatR;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateGeneralProposal;

public class CreateGeneralProposalCommand : IRequest<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid ProposedByStaffId { get; set; }
}

