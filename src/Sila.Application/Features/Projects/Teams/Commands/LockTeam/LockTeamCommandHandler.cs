using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.LockTeam;

internal sealed class LockTeamCommandHandler : IRequestHandler<LockTeamCommand, Result<Unit>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<LockTeamCommandHandler> _logger;

    public LockTeamCommandHandler(
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork,
        ILogger<LockTeamCommandHandler> logger)
    {
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }
    public async Task<Result<Unit>> Handle(LockTeamCommand request, CancellationToken cancellationToken)
    {
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }
        
        // Authorization: Only creator or current leader can assign a new leader
        if (request.RequestedByStudentId.HasValue && !team.CanAssignLeader(request.RequestedByStudentId.Value))
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "TeamLock.Unauthorized",
                "Only the team creator or current leader can lock a team.",
                "You do not have permission to lock a team leader."
            ));
        }

        if (request.MaxMember > team.MaxMembers)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "Team.MaxMember",
                "Team members it's not less then maxMember.",
                "Team members it's not less then maxMember."
            ));
        }

       
        team.LockTeam(request.MaxMember);
        if (request.MaxMember == 1)
        {
            var previousLeaderId = team.LeaderId;
            var newLeaderId = team.CreatorId;
            _logger.LogWarning($"Team {newLeaderId} has no leader assigned to it.");
            team.AssignLeader(newLeaderId.Value);
            foreach (var member in team.Members.Where(m => 
                         (previousLeaderId.HasValue && m.StudentId == previousLeaderId.Value) || 
                         m.StudentId == newLeaderId.Value))
            {
                _teamRepository.UpdateMember(member);
            }
        }
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return Result.Success(Unit.Value);
      
    }
}