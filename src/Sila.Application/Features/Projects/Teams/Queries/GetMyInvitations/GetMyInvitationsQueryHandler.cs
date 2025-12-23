using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetMyInvitations;

internal sealed class GetMyInvitationsQueryHandler : IRequestHandler<GetMyInvitationsQuery, Result<List<TeamInvitationDto>>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;

    public GetMyInvitationsQueryHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
    }

    public async Task<Result<List<TeamInvitationDto>>> Handle(GetMyInvitationsQuery request, CancellationToken cancellationToken)
    {
        var invitations = await _teamRepository.GetInvitationsByStudentIdAsync(request.StudentId, cancellationToken);
        
        if (!invitations.Any())
        {
            return Result.Success(new List<TeamInvitationDto>());
        }

        // Get all unique team IDs
        var teamIds = invitations.Select(i => i.TeamId).Distinct().ToList();
        
        // Get teams with details
        var teams = new List<Domain.Projects.Entities.Team>();
        foreach (var teamId in teamIds)
        {
            var team = await _teamRepository.GetByIdWithDetailsAsync(teamId, cancellationToken);
            if (team != null)
            {
                teams.Add(team);
            }
        }

        // Get all unique leader IDs
        var leaderIds = teams
            .Where(t => t.LeaderId.HasValue)
            .Select(t => t.LeaderId!.Value)
            .Distinct()
            .ToList();

        // Get leader names
        var leaderNames = leaderIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(leaderIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var result = invitations.Select(invitation =>
        {
            var team = teams.FirstOrDefault(t => t.Id == invitation.TeamId);
            if (team == null)
            {
                return null;
            }

            string? leaderName = null;
            if (team.LeaderId.HasValue)
            {
                leaderName = leaderNames.TryGetValue(team.LeaderId.Value, out var name) ? name : null;
            }

            return new TeamInvitationDto
            {
                Id = invitation.Id,
                TeamId = team.Id,
                TeamName = null, // Teams don't have names, can be enhanced later
                LeaderId = team.LeaderId,
                LeaderName = leaderName,
                CurrentMemberCount = team.Members.Count,
                MaxMembers = team.MaxMembers,
                RequestedDate = invitation.RequestedDate
            };
        })
        .Where(dto => dto != null)
        .Cast<TeamInvitationDto>()
        .ToList();

        return Result.Success(result);
    }
}

