using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByTeam;

internal sealed class GetProjectsByTeamQueryHandler : IRequestHandler<GetProjectsByTeamQuery, Result<List<GraduationProjectDto>>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly ITeamRepository _teamRepository;

    public GetProjectsByTeamQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        ITeamRepository teamRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _teamRepository = teamRepository;
    }

    public async Task<Result<List<GraduationProjectDto>>> Handle(GetProjectsByTeamQuery request, CancellationToken cancellationToken)
    {
        // التحقق من وجود الفريق
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<List<GraduationProjectDto>>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // التحقق من أن المستخدم هو عضو في الفريق (إذا تم توفير StudentId)
        if (request.StudentId.HasValue)
        {
            var isMember = team.LeaderId == request.StudentId.Value || 
                          team.Members.Any(m => m.StudentId == request.StudentId.Value);
            
            if (!isMember)
            {
                return Result.Failure<List<GraduationProjectDto>>(Error.Forbidden(
                    "TeamAccess.Forbidden",
                    "You are not a member of this team.",
                    "Only team members can view team projects."
                ));
            }
        }
        // Get all projects for the team (all statuses - needed for full project lifecycle)
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        
        // Filter projects by TeamId only (return all projects regardless of status)
        // This allows ProjectLifecyclePage to display projects in all stages:
        // Draft, Submitted, UnderReview, Approved, InProgress, etc.
        var teamProjects = allProjects
            .Where(p => p.TeamId == request.TeamId)
            .ToList();

        if (!teamProjects.Any())
        {
            return Result.Success(new List<GraduationProjectDto>());
        }

        // Get all unique student IDs from projects
        var studentIds = teamProjects
            .Where(p => p.StudentId.HasValue)
            .Select(p => p.StudentId!.Value)
            .Distinct()
            .ToList();

        // Get all unique staff IDs from supervisors
        var supervisorStaffIds = teamProjects
            .SelectMany(p => p.Supervisors)
            .Select(s => s.StaffId)
            .Distinct()
            .ToList();

        // Get all unique staff IDs from discussion committees (chairpersons and members)
        var discussionStaffIds = teamProjects
            .SelectMany(p => p.DiscussionCommittees ?? Enumerable.Empty<Domain.Projects.Entities.DiscussionCommittee>())
            .SelectMany(c => new[] { c.ChairpersonId }.Concat(c.MemberIds))
            .Distinct()
            .ToList();

        // Combine all staff IDs (supervisors + discussion committee members)
        var allStaffIds = supervisorStaffIds
            .Concat(discussionStaffIds)
            .Distinct()
            .ToList();

        // Get student names in a single query
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get staff names in a single query (for both supervisors and discussion committee members)
        var staffNames = allStaffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(allStaffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Create DTOs
        var result = teamProjects.Select(p => new GraduationProjectDto
        {
            Id = p.Id,
            Title = p.Title.Value,
            Description = p.Description,
            Status = p.Status.Value,
            StudentId = p.StudentId ?? Guid.Empty,
            StudentName = p.StudentId.HasValue && studentNames.TryGetValue(p.StudentId.Value, out var studentName) ? studentName : null,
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
                ChairpersonName = staffNames.TryGetValue(c.ChairpersonId, out var chairpersonName) ? chairpersonName : null,
                MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                MemberNames = c.MemberIds?.Select(m => staffNames.TryGetValue(m, out var memberName) ? memberName : null)
                    .Where(name => !string.IsNullOrEmpty(name))
                    .Cast<string>()
                    .ToList() ?? new List<string>(),
                ScheduledDate = c.ScheduledDate,
                Status = c.Status.Value,
                RoomId = c.RoomId,
                ProposedBy = c.ProposedBy,
                ApprovedBy = c.ApprovedBy,
                ApprovedAt = c.ApprovedAt,
                CancellationReason = c.CancellationReason,
                ChangedBy = c.ChangedBy,
                ChangedAt = c.ChangedAt
            }).ToList() ?? new List<DiscussionCommitteeDto>()
        }).ToList();

        return Result.Success(result);
    }
}
