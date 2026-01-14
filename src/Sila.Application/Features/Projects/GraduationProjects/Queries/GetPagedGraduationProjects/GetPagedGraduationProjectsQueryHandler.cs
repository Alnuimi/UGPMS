using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Projects.Entities;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetPagedGraduationProjects;

internal sealed class GetPagedGraduationProjectsQueryHandler : IRequestHandler<GetPagedGraduationProjectsQuery, Result<PagedGraduationProjectsDto>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IRoomRepository _roomRepository;

    public GetPagedGraduationProjectsQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository,
        ITeamRepository teamRepository,
        IRoomRepository roomRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
        _teamRepository = teamRepository;
        _roomRepository = roomRepository;
    }

    public async Task<Result<PagedGraduationProjectsDto>> Handle(GetPagedGraduationProjectsQuery request, CancellationToken cancellationToken)
    {
        // Apply Department Filter if provided
        IEnumerable<GraduationProject> allProjectsRaw;
        if (request.DepartmentId.HasValue && request.DepartmentId.Value != Guid.Empty)
        {
            allProjectsRaw = await _projectRepository.GetByDepartmentAsync(request.DepartmentId.Value, cancellationToken);
        }
        else
        {
            allProjectsRaw = await _projectRepository.GetAllAsync(cancellationToken);
        }

        // Exclude archived projects from active projects list
        var allProjects = allProjectsRaw
            .Where(p => p.Status != Domain.Projects.ValueObjects.ProjectStatus.Archived)
            .ToList();

        // To support search by student name/team members, we need names of all involved students
        var directStudentIds = allProjects
            .Where(p => p.StudentId.HasValue)
            .Select(p => p.StudentId!.Value)
            .Distinct()
            .ToList();

        var teamIds = allProjects
            .Where(p => p.TeamId.HasValue)
            .Select(p => p.TeamId!.Value)
            .Distinct()
            .ToList();

        // We need team info to get leaders/members
        var relevantTeams = teamIds.Any()
            ? await _teamRepository.GetByIdsAsync(teamIds, cancellationToken)
            : Enumerable.Empty<Team>();
        
        var teamsDict = relevantTeams.ToDictionary(t => t.Id);
        
        var teamMemberIds = teamsDict.Values
            .SelectMany(t => t.Members)
            .Select(m => m.StudentId)
            .Distinct()
            .ToList();

        var allRelevantStudentIdsForSearch = directStudentIds
            .Concat(teamMemberIds)
            .Distinct()
            .ToList();

        var allStudentNames = allRelevantStudentIdsForSearch.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(allRelevantStudentIdsForSearch, cancellationToken)
            : new Dictionary<Guid, string>();

        // Apply Search Term Filter
        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var searchTerm = request.SearchTerm.Trim().ToLower();
            allProjects = allProjects.Where(p => 
                p.Title.Value.ToLower().Contains(searchTerm) || 
                (p.StudentId.HasValue && allStudentNames.TryGetValue(p.StudentId.Value, out var name) && name.ToLower().Contains(searchTerm)) ||
                (p.TeamId.HasValue && teamsDict.TryGetValue(p.TeamId.Value, out var team) && 
                 team.Members.Any(m => allStudentNames.TryGetValue(m.StudentId, out var mName) && mName.ToLower().Contains(searchTerm)))
            ).ToList();
        }

        var totalCount = allProjects.Count();

        var pagedProjects = allProjects
            .OrderByDescending(p => p.CreatedDate)
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();

        // Already have student names for items being paged since we fetched all for searching
        var studentNames = allStudentNames;

        // Get all unique staff IDs from supervisors and discussion committees in paged projects
        var supervisorStaffIds = pagedProjects
            .SelectMany(p => p.Supervisors ?? Enumerable.Empty<Domain.Projects.Entities.Supervisor>())
            .Select(s => s.StaffId)
            .Distinct()
            .ToList();

        var committeeStaffIds = pagedProjects
            .SelectMany(p => p.DiscussionCommittees ?? Enumerable.Empty<Domain.Projects.Entities.DiscussionCommittee>())
            .SelectMany(c => new[] { c.ChairpersonId }
                .Concat(c.MemberIds ?? Enumerable.Empty<Guid>())
                .Concat(c.ProposedBy.HasValue ? new[] { c.ProposedBy.Value } : Enumerable.Empty<Guid>())
                .Concat(c.ApprovedBy.HasValue ? new[] { c.ApprovedBy.Value } : Enumerable.Empty<Guid>())
                .Concat(c.ChangedBy.HasValue ? new[] { c.ChangedBy.Value } : Enumerable.Empty<Guid>()))
            .Distinct()
            .ToList();

        var allStaffIds = supervisorStaffIds.Concat(committeeStaffIds).Distinct().ToList();

        // Get staff names in a single query
        var staffNames = allStaffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(allStaffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get all unique room IDs from discussion committees
        var roomIds = pagedProjects
            .SelectMany(p => p.DiscussionCommittees ?? Enumerable.Empty<Domain.Projects.Entities.DiscussionCommittee>())
            .Where(c => c.RoomId.HasValue)
            .Select(c => c.RoomId!.Value)
            .Distinct()
            .ToList();

        // Get room names in a single query
        var roomNames = roomIds.Any()
            ? await _roomRepository.GetRoomNamesByIdsAsync(roomIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        // Get student numbers and department IDs for the paged student IDs
        var pagedStudentIds = pagedProjects.Where(p => p.StudentId.HasValue).Select(p => p.StudentId!.Value).Distinct().ToList();
        var pagedTeamIds = pagedProjects.Where(p => p.TeamId.HasValue).Select(p => p.TeamId!.Value).Distinct().ToList();

        var teamLeaders = pagedTeamIds.Any()
            ? await _teamRepository.GetTeamLeadersByIdsAsync(pagedTeamIds, cancellationToken)
            : new Dictionary<Guid, Guid>();

        var allRelevantStudentIds = pagedStudentIds
            .Concat(teamLeaders.Values)
            .Distinct()
            .ToList();

        var studentDeptIds = allRelevantStudentIds.Any() 
            ? await _studentRepository.GetStudentDepartmentIdsByIdsAsync(allRelevantStudentIds, cancellationToken)
            : new Dictionary<Guid, Guid>();

        var allDeptIds = studentDeptIds.Values.Distinct().ToList();
        var departmentNames = allDeptIds.Any()
            ? await _departmentRepository.GetDepartmentNamesByIdsAsync(allDeptIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        var items = pagedProjects.Select(p => 
        {
            Guid? studentIdForDept = p.StudentId;
            string? studentName = null;

            if (p.StudentId.HasValue)
            {
                studentNames.TryGetValue(p.StudentId.Value, out studentName);
            }
            else if (p.TeamId.HasValue && teamsDict.TryGetValue(p.TeamId.Value, out var team))
            {
                var leaderId = team.LeaderId ?? team.CreatorId;
                if (leaderId.HasValue)
                {
                    studentIdForDept = leaderId;
                    studentNames.TryGetValue(leaderId.Value, out studentName);
                    if (studentName != null) studentName += " (Team)";
                }
            }

            return new GraduationProjectDto
            {
                Id = p.Id,
                Title = p.Title.Value,
                Description = p.Description,
                Status = p.Status.Value,
                StudentId = p.StudentId ?? Guid.Empty,
                StudentName = studentName,
                DepartmentName = studentIdForDept.HasValue && studentDeptIds.TryGetValue(studentIdForDept.Value, out var deptId) && departmentNames.TryGetValue(deptId, out var deptName) ? deptName : null,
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
                    ChairpersonName = staffNames.TryGetValue(c.ChairpersonId, out var chName) ? chName : null,
                    MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                    MemberNames = c.MemberIds?.Select(m => staffNames.TryGetValue(m, out var mName) ? mName : null).Where(n => n != null).ToList()!,
                    ScheduledDate = c.ScheduledDate,
                    Status = c.Status.Value,
                    RoomId = c.RoomId,
                    RoomName = c.RoomId.HasValue && roomNames.TryGetValue(c.RoomId.Value, out var rName) ? rName : null,
                    ProposedBy = c.ProposedBy,
                    ProposedByName = c.ProposedBy.HasValue && staffNames.TryGetValue(c.ProposedBy.Value, out var pName) ? pName : null,
                    ApprovedBy = c.ApprovedBy,
                    ApprovedByName = c.ApprovedBy.HasValue && staffNames.TryGetValue(c.ApprovedBy.Value, out var aName) ? aName : null,
                    ApprovedAt = c.ApprovedAt,
                    CancellationReason = c.CancellationReason,
                    ChangedBy = c.ChangedBy,
                    ChangedByName = c.ChangedBy.HasValue && staffNames.TryGetValue(c.ChangedBy.Value, out var cName) ? cName : null,
                    ChangedAt = c.ChangedAt
                }).ToList() ?? new List<DiscussionCommitteeDto>()
            };
        }).ToList();

        return Result.Success(new PagedGraduationProjectsDto
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        });
    }
}
