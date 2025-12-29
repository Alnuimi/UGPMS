using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;

/// <summary>
/// Handles the CreateJoinRequest command (student requests to join via link)
/// Note: Notifications are sent via Domain Events (JoinRequestCreatedEventHandler)
/// </summary>
internal sealed class CreateJoinRequestCommandHandler : IRequestHandler<CreateJoinRequestCommand, Result<Guid>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateJoinRequestCommandHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateJoinRequestCommand request, CancellationToken cancellationToken)
    {
        // Find team by join link (includes Members and JoinRequests)
        var team = await _teamRepository.GetByJoinLinkAsync(request.JoinLink, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Team.NotFound",
                $"Team with join link '{request.JoinLink}' not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Verify that TeamId matches the team found by join link
        if (team.Id != request.TeamId)
        {
            return Result.Failure<Guid>(Error.Validation(
                "TeamJoinRequest.TeamIdMismatch",
                "Team ID does not match the join link.",
                "The provided TeamId does not match the team associated with the join link."
            ));
        }

        // Verify student exists
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        if (student == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Student.NotFound",
                $"Student with ID {request.StudentId} not found.",
                "The specified student does not exist in the system."
            ));
        }

        // Check if student is already the leader (if leader exists)
        if (team.LeaderId.HasValue && team.LeaderId.Value == request.StudentId)
        {
            return Result.Failure<Guid>(Error.BusinessRule(
                "TeamJoinRequest.LeaderCannotRequest",
                "Team leader cannot send a join request to their own team.",
                "The team leader is already a member of the team."
            ));
        }

        // Check if student is already a member
        if (team.Members.Any(m => m.StudentId == request.StudentId))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "TeamJoinRequest.AlreadyMember",
                "Student is already a member of this team.",
                "The student is already part of the team."
            ));
        }

        // Check if student already has a pending request
        if (team.JoinRequests.Any(r => r.StudentId == request.StudentId && r.Status == RequestStatus.Pending))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "TeamJoinRequest.PendingRequestExists",
                "Student already has a pending join request for this team.",
                "A pending join request already exists for this student."
            ));
        }

        // Create join request
        var joinRequest = TeamJoinRequest.Create(team.Id, request.StudentId, JoinRequestType.ByLink);
        
        // Use Domain Method - this raises TeamJoinRequestCreatedEvent
        team.AddJoinRequest(joinRequest);

        // Add join request through repository
        await _teamRepository.AddJoinRequestAsync(joinRequest, cancellationToken);

        // Save changes - Domain Events will be processed via Outbox Pattern
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(joinRequest.Id);
    }
}
