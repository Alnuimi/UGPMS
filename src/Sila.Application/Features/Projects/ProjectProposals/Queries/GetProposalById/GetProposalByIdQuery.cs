using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetProposalById;

public class GetProposalByIdQuery : IRequest<ProjectProposalDto>
{
    public Guid Id { get; set; }
}

