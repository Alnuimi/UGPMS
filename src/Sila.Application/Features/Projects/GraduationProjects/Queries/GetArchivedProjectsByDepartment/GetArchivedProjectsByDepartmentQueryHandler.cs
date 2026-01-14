using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetArchivedProjectsByDepartment;

internal sealed class GetArchivedProjectsByDepartmentQueryHandler 
    : IRequestHandler<GetArchivedProjectsByDepartmentQuery, Result<PagedGraduationProjectsDto>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly ILogger<GetArchivedProjectsByDepartmentQueryHandler> _logger;

    public GetArchivedProjectsByDepartmentQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository,
        ITeamRepository teamRepository,
        ILogger<GetArchivedProjectsByDepartmentQueryHandler> logger)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
        _teamRepository = teamRepository;
        _logger = logger;
    }

    public async Task<Result<PagedGraduationProjectsDto>> Handle(
        GetArchivedProjectsByDepartmentQuery request, 
        CancellationToken cancellationToken)
    {
        // Get all department projects (including archived)
        var allDeptProjects = await _projectRepository.GetByDepartmentAsync(request.DepartmentId, cancellationToken);

        // Filter to only archived projects
        var archivedProjects = allDeptProjects
            .Where(p => p.Status == ProjectStatus.Archived)
            .ToList();

        // Get all unique student IDs from archived projects
        var directStudentIds = archivedProjects
            .Where(p => p.StudentId.HasValue)
            .Select(p => p.StudentId!.Value)
            .Distinct()
            .ToList();

        // Get team IDs and their member student IDs
        var teamIds = archivedProjects
            .Where(p => p.TeamId.HasValue)
            .Select(p => p.TeamId!.Value)
            .Distinct()
            .ToList();

        var teamMemberStudentIds = new List<Guid>();
        foreach (var teamId in teamIds)
        {
            var team = await _teamRepository.GetByIdAsync(teamId, cancellationToken);
            if (team != null)
            {
                teamMemberStudentIds.AddRange(team.Members.Select(m => m.StudentId));
            }
        }

        var allStudentIds = directStudentIds.Union(teamMemberStudentIds).Distinct().ToList();

        // Get student names
        var studentNames = allStudentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(allStudentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get supervisor staff IDs
        var supervisorStaffIds = archivedProjects
            .SelectMany(p => p.Supervisors)
            .Select(s => s.StaffId)
            .Distinct()
            .ToList();

        var supervisorNames = supervisorStaffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(supervisorStaffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Apply search filter if provided
        var filteredProjects = archivedProjects;
        if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var searchLower = request.SearchTerm.ToLowerInvariant();
            filteredProjects = archivedProjects
                .Where(p =>
                    p.Title.Value.ToLowerInvariant().Contains(searchLower) ||
                    p.Description.ToLowerInvariant().Contains(searchLower) ||
                    (p.StudentId.HasValue && studentNames.TryGetValue(p.StudentId.Value, out var studentName) &&
                     studentName.ToLowerInvariant().Contains(searchLower)) ||
                    (p.TeamId.HasValue && teamMemberStudentIds.Any(id => 
                        studentNames.TryGetValue(id, out var memberName) &&
                        memberName.ToLowerInvariant().Contains(searchLower)))
                )
                .ToList();
        }

        // Calculate pagination
        var totalCount = filteredProjects.Count;
        var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);
        var skip = (request.PageNumber - 1) * request.PageSize;
        var pagedProjects = filteredProjects.Skip(skip).Take(request.PageSize).ToList();

        // Pre-load all teams for paged projects to avoid N+1 queries
        var teamIdsForPaged = pagedProjects
            .Where(p => p.TeamId.HasValue)
            .Select(p => p.TeamId!.Value)
            .Distinct()
            .ToList();

        var teamsDict = new Dictionary<Guid, Domain.Projects.Entities.Team>();
        foreach (var teamId in teamIdsForPaged)
        {
            var team = await _teamRepository.GetByIdAsync(teamId, cancellationToken);
            if (team != null)
            {
                teamsDict[teamId] = team;
            }
        }

        // Map to DTOs
        var projectDtos = pagedProjects.Select(p =>
        {
            var dto = new GraduationProjectDto
            {
                Id = p.Id,
                Title = p.Title.Value,
                Description = p.Description,
                Status = p.Status.Value,
                CreatedDate = p.CreatedDate,
                StartedDate = p.StartedDate,
                SubmissionDate = p.SubmissionDate,
                TeamId = p.TeamId,
                StudentId = p.StudentId ?? Guid.Empty,
                ProjectProposalId = p.ProjectProposalId
            };

            // Map student
            if (p.StudentId.HasValue && studentNames.TryGetValue(p.StudentId.Value, out var studentName))
            {
                dto.StudentName = studentName;
            }

            // Map supervisors
            dto.Supervisors = p.Supervisors
                .Where(s => supervisorNames.TryGetValue(s.StaffId, out _))
                .Select(s => new SupervisorDto
                {
                    Id = s.Id,
                    StaffId = s.StaffId,
                    StaffName = supervisorNames.TryGetValue(s.StaffId, out var name) ? name : null,
                    Role = s.Role.ToString(),
                    AssignedDate = s.AssignedDate
                })
                .ToList();

            return dto;
        }).ToList();

        var result = new PagedGraduationProjectsDto
        {
            Items = projectDtos,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };

        return Result.Success(result);
    }
}

