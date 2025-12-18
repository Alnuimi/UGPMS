using MediatR;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.UpdateProposal;

public class UpdateProposalCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

