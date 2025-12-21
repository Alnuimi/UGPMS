using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SubmitProposalToDepartmentHead;

public class SubmitProposalToDepartmentHeadCommand : IRequest<Result<Unit>>
{
    public Guid ProposalId { get; set; }
}
