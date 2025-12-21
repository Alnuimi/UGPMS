using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.ApproveProposal;

public class ApproveProposalCommand : IRequest<Result<Unit>>
{
    public Guid ProposalId { get; set; }
    public Guid DepartmentHeadId { get; set; }
}
