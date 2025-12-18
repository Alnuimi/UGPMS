using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetAllProposals;

public class GetAllProposalsQuery : IRequest<List<ProjectProposalDto>>
{
}

