using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeam;

internal sealed class CreateTeamCommandHandler : IRequestHandler<CreateTeamCommand, Result<Guid>>
{
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateTeamCommandHandler(
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateTeamCommand request, CancellationToken cancellationToken)
    {
        // Verify student exists (Business Logic validation)
        var student = await _studentRepository.GetByIdAsync(request.LeaderId, cancellationToken);
        if (student == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Team.Leader.NotFound",
                $"Student with ID {request.LeaderId} not found.",
                $"The specified student does not exist in the system."
            ));
        }

        // Check if student already has a team (Business Logic validation)
        if (await _teamRepository.StudentHasTeamAsync(request.LeaderId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "Team.Leader.AlreadyHasTeam",
                $"Student with ID {request.LeaderId} already belongs to a team.",
                $"The student is already a member of another team."
            ));
        }

        // Use factory method instead of constructor
        var team = Team.Create(request.LeaderId);

        await _teamRepository.AddAsync(team, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(team.Id);
    }
}

