using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetGeneralProposals;

public class GetGeneralProposalsQuery : IRequest<Result<List<ProjectProposalDto>>>
{
}

