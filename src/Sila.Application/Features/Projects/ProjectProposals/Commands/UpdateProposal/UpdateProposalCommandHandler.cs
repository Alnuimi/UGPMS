using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.UpdateProposal;

internal sealed class UpdateProposalCommandHandler : IRequestHandler<UpdateProposalCommand, Unit>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(UpdateProposalCommand request, CancellationToken cancellationToken)
    {
        var proposal = await _proposalRepository.GetByIdAsync(request.Id, cancellationToken);
        if (proposal == null)
        {
            throw new KeyNotFoundException($"Proposal with ID {request.Id} not found.");
        }

        proposal.UpdateTitle(request.Title);
        proposal.UpdateDescription(request.Description);

        _proposalRepository.Update(proposal);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

