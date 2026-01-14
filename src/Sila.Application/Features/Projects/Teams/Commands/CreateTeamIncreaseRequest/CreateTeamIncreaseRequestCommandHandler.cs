using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeamIncreaseRequest;

internal sealed class CreateTeamIncreaseRequestCommandHandler : IRequestHandler<CreateTeamIncreaseRequestCommand, Result<Guid>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly ITeamIncreaseRequestRepository _requestRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateTeamIncreaseRequestCommandHandler(
        ITeamRepository teamRepository,
        ITeamIncreaseRequestRepository requestRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _requestRepository = requestRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateTeamIncreaseRequestCommand request, CancellationToken cancellationToken)
    {
        // Validate team exists
        var team = await _teamRepository.GetByIdWithDetailsAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Validate user is team member
        if (!team.Members.Any(m => m.StudentId == request.StudentId))
        {
            return Result.Failure<Guid>(Error.Forbidden(
                "TeamIncreaseRequest.Create.NotTeamMember",
                "Only team members can create increase requests.",
                "You must be a member of the team to create an increase request."
            ));
        }

        // Validate requestedCapacity > current MaxMembers
        if (request.RequestedCapacity <= team.MaxMembers)
        {
            return Result.Failure<Guid>(Error.Validation(
                "TeamIncreaseRequest.RequestedCapacity.Invalid",
                $"Requested capacity ({request.RequestedCapacity}) must be greater than current max members ({team.MaxMembers}).",
                "The requested capacity must be greater than the current maximum number of members."
            ));
        }

        // Business Rule: Count today's requests (server-side)
        var todayCount = await _requestRepository.CountTodayByTeamIdAsync(request.TeamId, cancellationToken);
        if (todayCount >= 3)
        {
            var tomorrow = DateTimeOffset.UtcNow.Date.AddDays(1);
            return Result.Failure<Guid>(Error.BusinessRule(
                "TeamIncreaseRequest.DailyLimitExceeded",
                $"Maximum of 3 requests per day exceeded. You have reached the daily limit. You can submit new requests starting from {tomorrow:yyyy-MM-dd}.",
                $"You have already submitted 3 requests today. The limit will reset at {tomorrow:yyyy-MM-dd} 00:00:00."
            ));
        }

        // Create request
        var increaseRequest = TeamIncreaseRequest.Create(
            request.TeamId,
            request.StudentId,
            request.Reason,
            request.RequestedCapacity);

        _requestRepository.Add(increaseRequest);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(increaseRequest.Id);
    }
}

