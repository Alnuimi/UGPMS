using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetMyTeams;

internal sealed class GetMyTeamsQueryHandler : IRequestHandler<GetMyTeamsQuery, Result<List<TeamDto>>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IGraduationProjectRepository _projectRepository;

    public GetMyTeamsQueryHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IGraduationProjectRepository projectRepository)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _projectRepository = projectRepository;
    }

    public async Task<Result<List<TeamDto>>> Handle(GetMyTeamsQuery request, CancellationToken cancellationToken)
    {
        var teams = await _teamRepository.GetByStudentIdAsync(request.StudentId, cancellationToken);
        
        // تصفية JoinRequests لكل فريق: إظهار فقط طلبات الانضمام (ByLink) وليس الدعوات (ByInvitation)
        var teamsWithFilteredRequests = teams.Select(team => new
        {
            Team = team,
            JoinRequests = team.JoinRequests
                .Where(r => r.RequestType == JoinRequestType.ByLink)
                .ToList(),
            SentInvitations = team.JoinRequests
                .Where(r => r.RequestType == JoinRequestType.ByInvitation)
                .ToList()
        }).ToList();
        
        // Get all unique student IDs from teams (leaders if exist, members, join requests, and sent invitations)
        var studentIds = new HashSet<Guid>();
        foreach (var item in teamsWithFilteredRequests)
        {
            var team = item.Team;
            if (team.LeaderId.HasValue)
            {
                studentIds.Add(team.LeaderId.Value);
            }
            foreach (var member in team.Members)
            {
                studentIds.Add(member.StudentId);
            }
            foreach (var joinRequest in item.JoinRequests)
            {
                studentIds.Add(joinRequest.StudentId);
            }
            foreach (var invitation in item.SentInvitations)
            {
                studentIds.Add(invitation.StudentId);
            }
        }

        // Get all unique project IDs from teams
        var projectIds = teamsWithFilteredRequests
            .Select(item => item.Team)
            .Where(t => t.ProjectId.HasValue)
            .Select(t => t.ProjectId!.Value)
            .Distinct()
            .ToList();

        // Get student names in a single query
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get student numbers in a single query
        var studentNumbers = studentIds.Any()
            ? await _studentRepository.GetStudentNumbersByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get department IDs for leaders (only IDs, no full student data needed)
        var departmentIds = studentIds.Any()
            ? await _studentRepository.GetStudentDepartmentIdsByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, Guid>();

        // Get project titles in a single query
        var projectTitles = projectIds.Any()
            ? await _projectRepository.GetProjectTitlesByIdsAsync(projectIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = teamsWithFilteredRequests.Select(item =>
        {
            var team = item.Team;
            string? leaderName = null;
            var leaderId = team.LeaderId.HasValue && team.LeaderId.Value != Guid.Empty ? team.LeaderId.Value : team.CreatorId!.Value;
            // if (team.LeaderId.HasValue || team.CreatorId.HasValue)
            // {
                leaderName = studentNames.TryGetValue(leaderId, out var name) ? name : null;
            // }
            
            Guid? departmentId = null;
            if (team.LeaderId.HasValue && departmentIds.TryGetValue(team.LeaderId.Value, out var leaderDeptId))
            {
                departmentId = leaderDeptId;
            }
            var projectTitle = team.ProjectId.HasValue && projectTitles.TryGetValue(team.ProjectId.Value, out var title) ? title : null;

            return new TeamDto
            {
                Id = team.Id,
                CreatorId = team.CreatorId,
                LeaderId = team.LeaderId,
                LeaderName = leaderName,
                DepartmentId = departmentId,
                ProjectId = team.ProjectId,
                ProjectTitle = projectTitle,
                JoinLink = team.JoinLink,
                WhatsAppGroupLink = team.WhatsAppGroupLink,
                MaxMembers = team.MaxMembers,
                CurrentMemberCount = team.Members.Count,
                Members = team.Members.Select(m =>
                {
                    var studentName = studentNames.TryGetValue(m.StudentId, out var sName) ? sName : null;
                    var studentNumber = studentNumbers.TryGetValue(m.StudentId, out var sNumber) ? sNumber : null;
                    return new TeamMemberDto
                    {
                        Id = m.Id,
                        StudentId = m.StudentId,
                        StudentName = studentName,
                        StudentNumber = studentNumber,
                        Role = m.Role.ToString(),
                        JoinedDate = m.JoinedDate
                    };
                }).ToList(),
                JoinRequests = item.JoinRequests.Select(r =>
                {
                    var studentName = studentNames.TryGetValue(r.StudentId, out var sName) ? sName : null;
                    var studentNumber = studentNumbers.TryGetValue(r.StudentId, out var sNumber) ? sNumber : null;
                    return new TeamJoinRequestDto
                    {
                        Id = r.Id,
                        StudentId = r.StudentId,
                        StudentName = studentName,
                        StudentNumber = studentNumber,
                        RequestType = r.RequestType.Value,
                        Status = r.Status.Value,
                        RequestedDate = r.RequestedDate,
                        RespondedDate = r.RespondedDate,
                        ResponseMessage = r.ResponseMessage
                    };
                }).ToList(),
                SentInvitations = item.SentInvitations.Select(r =>
                {
                    var studentName = studentNames.TryGetValue(r.StudentId, out var sName) ? sName : null;
                    var studentNumber = studentNumbers.TryGetValue(r.StudentId, out var sNumber) ? sNumber : null;
                    return new TeamJoinRequestDto
                    {
                        Id = r.Id,
                        StudentId = r.StudentId,
                        StudentName = studentName,
                        StudentNumber = studentNumber,
                        RequestType = r.RequestType.Value,
                        Status = r.Status.Value,
                        RequestedDate = r.RequestedDate,
                        RespondedDate = r.RespondedDate,
                        ResponseMessage = r.ResponseMessage
                    };
                }).ToList(),
                CreatedAt = team.CreatedAt,
                UpdatedAt = team.UpdatedAt
            };
        }).ToList();

        return Result.Success(result);
    }
}

