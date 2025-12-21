using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SelectProposal;

internal sealed class SelectProposalCommandHandler : IRequestHandler<SelectProposalCommand, Result<Unit>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public SelectProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(SelectProposalCommand request, CancellationToken cancellationToken)
    {
        var proposal = await _proposalRepository.GetByIdAsync(request.ProposalId, cancellationToken);
        if (proposal == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "ProjectProposal.NotFound",
                $"Proposal with ID {request.ProposalId} not found.",
                "The specified project proposal does not exist in the system."
            ));
        }

        var team = await _teamRepository.GetByIdAsync(request.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {request.TeamId} not found.",
                "The specified team does not exist in the system."
            ));
        }

        // Check if proposal is already selected or assigned
        if (proposal.Status != Domain.Projects.ValueObjects.ProposalStatus.Active)
        {
            return Result.Failure<Unit>(Error.Conflict(
                "ProjectProposal.AlreadySelected",
                $"Proposal with ID {request.ProposalId} is already selected or assigned.",
                "The proposal has already been selected by another team."
            ));
        }

        proposal.Select(request.TeamId);
        _proposalRepository.Update(proposal);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
