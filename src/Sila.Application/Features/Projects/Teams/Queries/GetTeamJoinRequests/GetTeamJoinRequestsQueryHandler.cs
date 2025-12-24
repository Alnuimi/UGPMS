using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetTeamJoinRequests;

internal sealed class GetTeamJoinRequestsQueryHandler : IRequestHandler<GetTeamJoinRequestsQuery, Result<List<TeamJoinRequestDto>>>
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

    public async Task<Result<List<TeamJoinRequestDto>>> Handle(GetTeamJoinRequestsQuery request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<List<TeamJoinRequestDto>>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // تصفية JoinRequests: إظهار فقط طلبات الانضمام (ByLink) وليس الدعوات (ByInvitation)
        // الدعوات (ByInvitation) لا يجب أن تظهر في قائمة طلبات الانضمام لأنها تم إرسالها من الفريق
        var joinRequests = team.JoinRequests
            .Where(r => r.RequestType == JoinRequestType.ByLink)
            .ToList();

        // Get all unique student IDs from filtered join requests
        var studentIds = joinRequests
            .Select(r => r.StudentId)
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

        var result = joinRequests.Select(r =>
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
        }).ToList();

        return Result.Success(result);
    }
}

