using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.AssignProposalToTeam;

internal sealed class AssignProposalToTeamCommandHandler : IRequestHandler<AssignProposalToTeamCommand, Unit>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignProposalToTeamCommandHandler(
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(AssignProposalToTeamCommand request, CancellationToken cancellationToken)
    {
        var proposal = await _proposalRepository.GetByIdAsync(request.ProposalId, cancellationToken);
        if (proposal == null)
        {
            throw new KeyNotFoundException($"Proposal with ID {request.ProposalId} not found.");
        }

        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            throw new KeyNotFoundException($"Team with ID {request.TeamId} not found.");
        }

        proposal.AssignToTeam(request.TeamId);
        _proposalRepository.Update(proposal);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

