using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateGeneralProposal;

public class CreateGeneralProposalCommandHandler : IRequestHandler<CreateGeneralProposalCommand, Guid>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateGeneralProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(CreateGeneralProposalCommand request, CancellationToken cancellationToken)
    {
        var proposalType = ProposalType.General;
        var proposal = new ProjectProposal(
            request.Title,
            request.Description,
            proposalType,
            proposedBy: null,
            proposedByStaff: request.ProposedByStaffId);

        await _proposalRepository.AddAsync(proposal, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return proposal.Id;
    }
}

