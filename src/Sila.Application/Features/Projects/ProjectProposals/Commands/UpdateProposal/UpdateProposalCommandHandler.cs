using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.UpdateProposal;

internal sealed class UpdateProposalCommandHandler : IRequestHandler<UpdateProposalCommand, Result<Unit>>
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

    public async Task<Result<Unit>> Handle(UpdateProposalCommand request, CancellationToken cancellationToken)
    {
        var proposal = await _proposalRepository.GetByIdAsync(request.Id, cancellationToken);
        if (proposal == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "ProjectProposal.NotFound",
                $"Proposal with ID {request.Id} not found.",
                "The specified project proposal does not exist in the system."
            ));
        }

        proposal.UpdateTitle(request.Title);
        proposal.UpdateDescription(request.Description);

        _proposalRepository.Update(proposal);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

