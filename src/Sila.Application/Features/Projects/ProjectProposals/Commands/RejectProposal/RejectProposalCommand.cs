using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.RejectProposal;

public class RejectProposalCommand : IRequest<Result<Unit>>
{
    public Guid ProposalId { get; set; }
    public Guid DepartmentHeadId { get; set; }
    public string? Reason { get; set; }
}
