using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SelectProposal;

public class SelectProposalCommand : IRequest<Result<Unit>>
{
    public Guid ProposalId { get; set; }
    public Guid TeamId { get; set; }
}
