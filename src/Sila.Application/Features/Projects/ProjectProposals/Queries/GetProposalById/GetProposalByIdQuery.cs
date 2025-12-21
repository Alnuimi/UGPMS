using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetProposalById;

public class GetProposalByIdQuery : IRequest<Result<ProjectProposalDto>>
{
    public Guid Id { get; set; }
}

