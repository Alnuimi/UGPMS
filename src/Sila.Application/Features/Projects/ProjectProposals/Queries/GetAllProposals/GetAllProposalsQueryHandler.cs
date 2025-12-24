using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetAllProposals;

internal sealed class GetAllProposalsQueryHandler : IRequestHandler<GetAllProposalsQuery, Result<List<ProjectProposalDto>>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly ITeamRepository _teamRepository;

    public GetAllProposalsQueryHandler(
        IProjectProposalRepository proposalRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        ITeamRepository teamRepository)
    {
        _proposalRepository = proposalRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _teamRepository = teamRepository;
    }

    public async Task<Result<List<ProjectProposalDto>>> Handle(GetAllProposalsQuery request, CancellationToken cancellationToken)
    {
        var proposals = await _proposalRepository.GetAllAsync(cancellationToken);
        
        // Filter proposals based on user access
        List<Domain.Projects.Entities.ProjectProposal> filteredProposals;
        
        if (request.StudentId.HasValue)
        {
            // Get all teams the student is a member of
            var studentTeams = await _teamRepository.GetByStudentIdAsync(request.StudentId.Value, cancellationToken);
            var studentTeamIds = studentTeams.Select(t => t.Id).ToHashSet();
            
            // Filter: Show all General proposals + TeamSpecific proposals
            filteredProposals = proposals.Where(p =>
            {
                // Always show General proposals
                if (p.ProposalType == ProposalType.General)
                    return true;
                
                // For TeamSpecific proposals:
                // 1. Show if student created it (ProposedBy == StudentId)
                // 2. Show if student is in the assigned team
                if (p.ProposalType == ProposalType.TeamSpecific)
                {
                    // Show if student created this proposal
                    if (p.ProposedBy.HasValue && p.ProposedBy.Value == request.StudentId.Value)
                        return true;
                    
                    // Show if student is in the assigned team
                    if (p.AssignedTeamId.HasValue && studentTeamIds.Contains(p.AssignedTeamId.Value))
                        return true;
                }
                
                // Don't show other TeamSpecific proposals
                return false;
            }).ToList();
        }
        else if (request.StaffId.HasValue)
        {
            // If StaffId provided (staff user), show all General proposals + proposals created by this staff
            filteredProposals = proposals.Where(p =>
            {
                // Always show General proposals
                if (p.ProposalType == ProposalType.General)
                    return true;
                
                // Show TeamSpecific proposals created by this staff (if staff can create team proposals)
                // Note: Currently only students can create TeamSpecific proposals, but keeping this for future flexibility
                if (p.ProposalType == ProposalType.TeamSpecific && p.ProposedByStaff.HasValue && p.ProposedByStaff.Value == request.StaffId.Value)
                    return true;
                
                return false;
            }).ToList();
        }
        else
        {
            // If no StudentId or StaffId provided, show only General proposals
            filteredProposals = proposals.Where(p => p.ProposalType == ProposalType.General).ToList();
        }
        
        // Get all unique student IDs from filtered proposals
        var studentIds = filteredProposals
            .Where(p => p.ProposedBy.HasValue)
            .Select(p => p.ProposedBy!.Value)
            .Distinct()
            .ToList();

        // Get all unique staff IDs from filtered proposals
        var staffIds = filteredProposals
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

        var result = filteredProposals.Select(p => new ProjectProposalDto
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

