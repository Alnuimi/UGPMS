using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetSubmittedProposalsForDepartmentHead;

internal sealed class GetSubmittedProposalsForDepartmentHeadQueryHandler : IRequestHandler<GetSubmittedProposalsForDepartmentHeadQuery, Result<List<ProjectProposalDto>>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetSubmittedProposalsForDepartmentHeadQueryHandler(
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<List<ProjectProposalDto>>> Handle(GetSubmittedProposalsForDepartmentHeadQuery request, CancellationToken cancellationToken)
    {
        // Get all proposals with Submitted or UnderReview status
        var allProposals = await _proposalRepository.GetAllAsync(cancellationToken);
        var submittedProposals = allProposals
            .Where(p => p.Status == ProposalStatus.Submitted || p.Status == ProposalStatus.UnderReview)
            .ToList();

        // Filter proposals by department head
        var filteredProposals = new List<Domain.Projects.Entities.ProjectProposal>();

        foreach (var proposal in submittedProposals)
        {
            if (!proposal.AssignedTeamId.HasValue)
                continue;

            var team = await _teamRepository.GetByIdAsync(proposal.AssignedTeamId.Value, cancellationToken);
            if (team == null || !team.LeaderId.HasValue)
                continue;

            var student = await _studentRepository.GetByIdAsync(team.LeaderId.Value, cancellationToken);
            if (student == null)
                continue;

            var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
            if (department == null || !department.HeadId.HasValue)
                continue;

            // Check if this proposal belongs to a department headed by the requested staff member
            if (department.HeadId.Value == request.DepartmentHeadStaffId)
            {
                filteredProposals.Add(proposal);
            }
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

