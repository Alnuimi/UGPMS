using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Queries.GetMyTeams;

internal sealed class GetMyTeamsQueryHandler : IRequestHandler<GetMyTeamsQuery, List<TeamDto>>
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

    public async Task<List<TeamDto>> Handle(GetMyTeamsQuery request, CancellationToken cancellationToken)
    {
        var teams = await _teamRepository.GetByStudentIdAsync(request.StudentId, cancellationToken);
        var students = await _studentRepository.GetAllAsync(cancellationToken);
        var projects = await _projectRepository.GetAllAsync(cancellationToken);

        return teams.Select(team =>
        {
            var leader = students.FirstOrDefault(s => s.Id == team.LeaderId);
            var project = team.ProjectId.HasValue 
                ? projects.FirstOrDefault(p => p.Id == team.ProjectId.Value)
                : null;

            return new TeamDto
            {
                Id = team.Id,
                LeaderId = team.LeaderId,
                LeaderName = leader?.Name,
                ProjectId = team.ProjectId,
                ProjectTitle = project?.Title.Value,
                JoinLink = team.JoinLink,
                WhatsAppGroupLink = team.WhatsAppGroupLink,
                MaxMembers = team.MaxMembers,
                CurrentMemberCount = team.Members.Count,
                Members = team.Members.Select(m =>
                {
                    var student = students.FirstOrDefault(s => s.Id == m.StudentId);
                    return new TeamMemberDto
                    {
                        Id = m.Id,
                        StudentId = m.StudentId,
                        StudentName = student?.Name,
                        StudentNumber = student?.StudentNumber,
                        Role = m.Role.ToString(),
                        JoinedDate = m.JoinedDate
                    };
                }).ToList(),
                JoinRequests = team.JoinRequests.Select(r =>
                {
                    var student = students.FirstOrDefault(s => s.Id == r.StudentId);
                    return new TeamJoinRequestDto
                    {
                        Id = r.Id,
                        StudentId = r.StudentId,
                        StudentName = student?.Name,
                        StudentNumber = student?.StudentNumber,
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
    }
}

