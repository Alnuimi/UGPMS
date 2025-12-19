using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeam;

public class CreateTeamCommandHandler : IRequestHandler<CreateTeamCommand, Guid>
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

    public async Task<Guid> Handle(CreateTeamCommand request, CancellationToken cancellationToken)
    {
        // Verify student exists
        var student = await _studentRepository.GetByIdAsync(request.LeaderId, cancellationToken);
        if (student == null)
        {
            throw new KeyNotFoundException($"Student with ID {request.LeaderId} not found.");
        }

        // Check if student already has a team
        if (await _teamRepository.StudentHasTeamAsync(request.LeaderId, cancellationToken))
        {
            throw new InvalidOperationException($"Student with ID {request.LeaderId} already belongs to a team.");
        }

        // Use factory method instead of constructor
        var team = Team.Create(request.LeaderId);

        await _teamRepository.AddAsync(team, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return team.Id;
    }
}

