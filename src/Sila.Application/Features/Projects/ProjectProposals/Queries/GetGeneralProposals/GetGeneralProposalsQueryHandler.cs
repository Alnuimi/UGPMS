using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetGeneralProposals;

internal sealed class GetGeneralProposalsQueryHandler : IRequestHandler<GetGeneralProposalsQuery, Result<List<ProjectProposalDto>>>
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

    public async Task<Result<List<ProjectProposalDto>>> Handle(GetGeneralProposalsQuery request, CancellationToken cancellationToken)
    {
        var proposals = await _proposalRepository.GetAllAsync(cancellationToken);
        
        var generalProposals = proposals
            .Where(p => p.ProposalType == ProposalType.General)
            .ToList();

        // Get all unique staff IDs from general proposals
        var staffIds = generalProposals
            .Where(p => p.ProposedByStaff.HasValue)
            .Select(p => p.ProposedByStaff!.Value)
            .Distinct()
            .ToList();

        // Get staff names in a single query
        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = generalProposals.Select(p => new ProjectProposalDto
        {
            Id = p.Id,
            Title = p.Title,
            Description = p.Description,
            ProposalType = p.ProposalType.Value,
            Status = p.Status.Value,
            ProposedByStaff = p.ProposedByStaff,
            ProposedByStaffName = p.ProposedByStaff.HasValue && staffNames.TryGetValue(p.ProposedByStaff.Value, out var staffName) ? staffName : null,
            AssignedTeamId = p.AssignedTeamId,
            CreatedDate = p.CreatedDate
        }).ToList();

        return Result.Success(result);
    }
}

