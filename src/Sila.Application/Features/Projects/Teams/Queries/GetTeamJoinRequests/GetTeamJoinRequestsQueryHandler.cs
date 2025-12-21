using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamJoinRequests;

internal sealed class GetTeamJoinRequestsQueryHandler : IRequestHandler<GetTeamJoinRequestsQuery, List<TeamJoinRequestDto>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;

    public GetTeamJoinRequestsQueryHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
    }

    public async Task<List<TeamJoinRequestDto>> Handle(GetTeamJoinRequestsQuery request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with ID {request.TeamId} not found.");
        }

        var students = await _studentRepository.GetAllAsync(cancellationToken);

        return team.JoinRequests.Select(r => new TeamJoinRequestDto
        {
            Id = r.Id,
            StudentId = r.StudentId,
            StudentName = students.FirstOrDefault(s => s.Id == r.StudentId)?.Name,
            StudentNumber = students.FirstOrDefault(s => s.Id == r.StudentId)?.StudentNumber,
            RequestType = r.RequestType.Value,
            Status = r.Status.Value,
            RequestedDate = r.RequestedDate,
            RespondedDate = r.RespondedDate,
            ResponseMessage = r.ResponseMessage
        }).ToList();
    }
}

