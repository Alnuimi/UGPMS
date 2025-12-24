using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetAllProposals;

public class GetAllProposalsQuery : IRequest<Result<List<ProjectProposalDto>>>
{
    public Guid? StudentId { get; set; } // سيتم تعيينه من JWT token في Controller (اختياري)
    public Guid? StaffId { get; set; } // سيتم تعيينه من JWT token في Controller (اختياري)
}

