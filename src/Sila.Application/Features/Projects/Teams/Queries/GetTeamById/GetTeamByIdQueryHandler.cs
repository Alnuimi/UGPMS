using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamById;

internal sealed class GetTeamByIdQueryHandler : IRequestHandler<GetTeamByIdQuery, Result<TeamDto>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IGraduationProjectRepository _projectRepository;

    public GetTeamByIdQueryHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IGraduationProjectRepository projectRepository)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _projectRepository = projectRepository;
    }

    public async Task<Result<TeamDto>> Handle(GetTeamByIdQuery request, CancellationToken cancellationToken)
    {
        // Use GetByIdWithDetailsAsync to include Members and JoinRequests
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.Id, cancellationToken);
        
        if (team == null)
        {
            return Result.Failure<TeamDto>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.Id} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // تصفية JoinRequests: إظهار فقط طلبات الانضمام (ByLink) وليس الدعوات (ByInvitation)
        // الدعوات (ByInvitation) لا يجب أن تظهر في قائمة طلبات الانضمام لأنها تم إرسالها من الفريق
        var joinRequests = team.JoinRequests
            .Where(r => r.RequestType == JoinRequestType.ByLink)
            .ToList();

        // جلب الدعوات المرسلة (ByInvitation)
        var sentInvitations = team.JoinRequests
            .Where(r => r.RequestType == JoinRequestType.ByInvitation)
            .ToList();

        // Get all unique student IDs from team (leader if exists, members, join requests, and sent invitations)
        var studentIds = new HashSet<Guid>();
        if (team.LeaderId.HasValue)
        {
            studentIds.Add(team.LeaderId.Value);
        }
        foreach (var member in team.Members)
        {
            studentIds.Add(member.StudentId);
        }
        foreach (var joinRequest in joinRequests)
        {
            studentIds.Add(joinRequest.StudentId);
        }
        foreach (var invitation in sentInvitations)
        {
            studentIds.Add(invitation.StudentId);
        }

        // Get student names in a single query
        var studentNames = await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken);

        // Get student numbers in a single query
        var studentNumbers = await _studentRepository.GetStudentNumbersByIdsAsync(studentIds, cancellationToken);

        // Get department IDs for leader (only ID, no full student data needed)
        Guid? departmentId = null;
        if (team.LeaderId.HasValue)
        {
            var departmentIds = await _studentRepository.GetStudentDepartmentIdsByIdsAsync(
                new[] { team.LeaderId.Value }, 
                cancellationToken);
            if (departmentIds.TryGetValue(team.LeaderId.Value, out var leaderDeptId))
            {
                departmentId = leaderDeptId;
            }
        }

        // Get project title if exists
        string? projectTitle = null;
        if (team.ProjectId.HasValue)
        {
            var projectTitles = await _projectRepository.GetProjectTitlesByIdsAsync(new[] { team.ProjectId.Value }, cancellationToken);
            projectTitle = projectTitles.TryGetValue(team.ProjectId.Value, out var title) ? title : null;
        }

        string? leaderName = null;
        if (team.LeaderId.HasValue)
        {
            leaderName = studentNames.TryGetValue(team.LeaderId.Value, out var leaderNameValue) ? leaderNameValue : null;
        }

        var dto = new TeamDto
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
            JoinRequests = joinRequests.Select(r =>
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
            SentInvitations = sentInvitations.Select(r =>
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

        return Result.Success(dto);
    }
}

