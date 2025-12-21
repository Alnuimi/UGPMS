using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetAllProposals;

internal sealed class GetAllProposalsQueryHandler : IRequestHandler<GetAllProposalsQuery, Result<List<ProjectProposalDto>>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetAllProposalsQueryHandler(
        IProjectProposalRepository proposalRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _proposalRepository = proposalRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<List<ProjectProposalDto>>> Handle(GetAllProposalsQuery request, CancellationToken cancellationToken)
    {
        var proposals = await _proposalRepository.GetAllAsync(cancellationToken);
        
        // Get all unique student IDs from proposals
        var studentIds = proposals
            .Where(p => p.ProposedBy.HasValue)
            .Select(p => p.ProposedBy!.Value)
            .Distinct()
            .ToList();

        // Get all unique staff IDs from proposals
        var staffIds = proposals
            .Where(p => p.ProposedByStaff.HasValue)
            .Select(p => p.ProposedByStaff!.Value)
            .Distinct()
            .ToList();

        // Get student names in a single query
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get staff names in a single query
        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = proposals.Select(p => new ProjectProposalDto
        {
            Id = p.Id,
            Title = p.Title,
            Description = p.Description,
            ProposalType = p.ProposalType.Value,
            Status = p.Status.Value,
            ProposedBy = p.ProposedBy,
            ProposedByName = p.ProposedBy.HasValue && studentNames.TryGetValue(p.ProposedBy.Value, out var studentName) ? studentName : null,
            ProposedByStaff = p.ProposedByStaff,
            ProposedByStaffName = p.ProposedByStaff.HasValue && staffNames.TryGetValue(p.ProposedByStaff.Value, out var staffName) ? staffName : null,
            AssignedTeamId = p.AssignedTeamId,
            CreatedDate = p.CreatedDate
        }).ToList();

        return Result.Success(result);
    }
}

