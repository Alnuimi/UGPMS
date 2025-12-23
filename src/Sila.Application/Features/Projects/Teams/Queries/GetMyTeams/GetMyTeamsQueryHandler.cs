using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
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
        
        // Get all unique student IDs from teams (leaders if exist, members, join requests)
        var studentIds = new HashSet<Guid>();
        foreach (var team in teams)
        {
            if (team.LeaderId.HasValue)
            {
                studentIds.Add(team.LeaderId.Value);
            }
            foreach (var member in team.Members)
            {
                studentIds.Add(member.StudentId);
            }
            foreach (var joinRequest in team.JoinRequests)
            {
                studentIds.Add(joinRequest.StudentId);
            }
        }

        // Get all unique project IDs from teams
        var projectIds = teams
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

        // Get project titles in a single query
        var projectTitles = projectIds.Any()
            ? await _projectRepository.GetProjectTitlesByIdsAsync(projectIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = teams.Select(team =>
        {
            string? leaderName = null;
            if (team.LeaderId.HasValue)
            {
                leaderName = studentNames.TryGetValue(team.LeaderId.Value, out var name) ? name : null;
            }
            var projectTitle = team.ProjectId.HasValue && projectTitles.TryGetValue(team.ProjectId.Value, out var title) ? title : null;

            return new TeamDto
            {
                Id = team.Id,
                LeaderId = team.LeaderId,
                LeaderName = leaderName,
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
                JoinRequests = team.JoinRequests.Select(r =>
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

