using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetGeneralProposals;

internal sealed class GetGeneralProposalsQueryHandler : IRequestHandler<GetGeneralProposalsQuery, List<ProjectProposalDto>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetGeneralProposalsQueryHandler(
        IProjectProposalRepository proposalRepository,
        IUniversityStaffRepository staffRepository)
    {
        _proposalRepository = proposalRepository;
        _staffRepository = staffRepository;
    }

    public async Task<List<ProjectProposalDto>> Handle(GetGeneralProposalsQuery request, CancellationToken cancellationToken)
    {
        var proposals = await _proposalRepository.GetAllAsync(cancellationToken);
        var staff = await _staffRepository.GetAllAsync(cancellationToken);

        return proposals
            .Where(p => p.ProposalType == ProposalType.General)
            .Select(p => new ProjectProposalDto
            {
                Id = p.Id,
                Title = p.Title,
                Description = p.Description,
                ProposalType = p.ProposalType.Value,
                Status = p.Status.Value,
                ProposedByStaff = p.ProposedByStaff,
                ProposedByStaffName = p.ProposedByStaff.HasValue ? staff.FirstOrDefault(s => s.Id == p.ProposedByStaff.Value)?.Name : null,
                AssignedTeamId = p.AssignedTeamId,
                CreatedDate = p.CreatedDate
            }).ToList();
    }
}

