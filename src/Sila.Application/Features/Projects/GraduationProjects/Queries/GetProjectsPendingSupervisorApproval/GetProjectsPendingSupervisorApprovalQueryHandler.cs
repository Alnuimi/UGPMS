using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsPendingSupervisorApproval;

internal sealed class GetProjectsPendingSupervisorApprovalQueryHandler : IRequestHandler<GetProjectsPendingSupervisorApprovalQuery, Result<List<GraduationProjectDto>>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetProjectsPendingSupervisorApprovalQueryHandler(
        IGraduationProjectRepository projectRepository,
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _projectRepository = projectRepository;
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<List<GraduationProjectDto>>> Handle(GetProjectsPendingSupervisorApprovalQuery request, CancellationToken cancellationToken)
    {
        // Get all projects
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);

        // Filter projects that have the supervisor with the requested StaffId
        var projectsWithSupervisor = allProjects
            .Where(p => p.Supervisors.Any(s => s.StaffId == request.SupervisorStaffId))
            .ToList();

        // Filter projects that have Proposal with DepartmentHeadApproved status
        var filteredProjects = new List<Domain.Projects.Entities.GraduationProject>();

        foreach (var project in projectsWithSupervisor)
        {
            if (!project.ProjectProposalId.HasValue)
                continue;

            var proposal = await _proposalRepository.GetByIdAsync(project.ProjectProposalId.Value, cancellationToken);
            if (proposal == null)
                continue;

            // Check if proposal status is DepartmentHeadApproved (pending supervisor approval)
            if (proposal.Status == ProposalStatus.DepartmentHeadApproved)
            {
                filteredProjects.Add(project);
            }
        }

        // Get all unique student IDs from projects
        var studentIds = filteredProjects
            .Where(p => p.StudentId.HasValue)
            .Select(p => p.StudentId!.Value)
            .Distinct()
            .ToList();

        // Get all unique staff IDs from supervisors
        var supervisorStaffIds = filteredProjects
            .SelectMany(p => p.Supervisors)
            .Select(s => s.StaffId)
            .Distinct()
            .ToList();

        // Get student names in a single query
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get staff names in a single query
        var staffNames = supervisorStaffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(supervisorStaffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Create DTOs
        var result = filteredProjects.Select(p => new GraduationProjectDto
        {
            Id = p.Id,
            Title = p.Title.Value,
            Description = p.Description,
            Status = p.Status.Value,
            StudentId = p.StudentId ?? Guid.Empty,
            StudentName = p.StudentId.HasValue && studentNames.TryGetValue(p.StudentId.Value, out var name) ? name : null,
            TeamId = p.TeamId,
            ProjectProposalId = p.ProjectProposalId,
            CreatedDate = p.CreatedDate,
            SubmissionDate = p.SubmissionDate,
            StartedDate = p.StartedDate,
            Supervisors = p.Supervisors?.Select(s => new SupervisorDto
            {
                Id = s.Id,
                StaffId = s.StaffId,
                StaffName = staffNames.TryGetValue(s.StaffId, out var staffName) ? staffName : null,
                Role = s.Role.ToString(),
                AssignedDate = s.AssignedDate
            }).ToList() ?? new List<SupervisorDto>(),
            DiscussionCommittees = p.DiscussionCommittees?.Select(c => new DiscussionCommitteeDto
            {
                Id = c.Id,
                ChairpersonId = c.ChairpersonId,
                MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                ScheduledDate = c.ScheduledDate
            }).ToList() ?? new List<DiscussionCommitteeDto>()
        }).ToList();

        return Result.Success(result);
    }
}
