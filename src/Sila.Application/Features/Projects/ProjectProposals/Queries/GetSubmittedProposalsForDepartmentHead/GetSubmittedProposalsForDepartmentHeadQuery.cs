using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetSubmittedProposalsForDepartmentHead;

public class GetSubmittedProposalsForDepartmentHeadQuery : IRequest<Result<List<ProjectProposalDto>>>
{
    public Guid DepartmentHeadStaffId { get; set; }
}

