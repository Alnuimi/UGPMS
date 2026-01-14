using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetArchivedProjectsBySupervisor;

internal sealed class GetArchivedProjectsBySupervisorQueryHandler 
    : IRequestHandler<GetArchivedProjectsBySupervisorQuery, Result<List<GraduationProjectDto>>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly ILogger<GetArchivedProjectsBySupervisorQueryHandler> _logger;

    public GetArchivedProjectsBySupervisorQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        ITeamRepository teamRepository,
        ILogger<GetArchivedProjectsBySupervisorQueryHandler> logger)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _teamRepository = teamRepository;
        _logger = logger;
    }

    public async Task<Result<List<GraduationProjectDto>>> Handle(
        GetArchivedProjectsBySupervisorQuery request, 
        CancellationToken cancellationToken)
    {
        // Get all supervised projects
        var allSupervisedProjects = await _projectRepository.GetBySupervisorIdAsync(request.SupervisorStaffId, cancellationToken);

        // Filter to only archived projects
        var archivedProjects = allSupervisedProjects
            .Where(p => p.Status == ProjectStatus.Archived)
            .ToList();

        // Get all unique student IDs
        var directStudentIds = archivedProjects
            .Where(p => p.StudentId.HasValue)
            .Select(p => p.StudentId!.Value)
            .Distinct()
            .ToList();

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

        // Pre-load all teams to avoid N+1 queries
        var teamsDict = new Dictionary<Guid, Domain.Projects.Entities.Team>();
        foreach (var teamId in teamIds)
        {
            var team = await _teamRepository.GetByIdAsync(teamId, cancellationToken);
            if (team != null)
            {
                teamsDict[teamId] = team;
            }
        }

        // Map to DTOs
        var projectDtos = archivedProjects.Select(p =>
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

        return Result.Success(projectDtos);
    }
}

