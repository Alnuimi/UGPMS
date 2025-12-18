using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetGeneralProposals;

public class GetGeneralProposalsQuery : IRequest<List<ProjectProposalDto>>
{
}

