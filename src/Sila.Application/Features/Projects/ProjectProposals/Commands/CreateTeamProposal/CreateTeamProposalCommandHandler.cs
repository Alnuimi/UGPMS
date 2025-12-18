using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateTeamProposal;

public class CreateTeamProposalCommandHandler : IRequestHandler<CreateTeamProposalCommand, Guid>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateTeamProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(CreateTeamProposalCommand request, CancellationToken cancellationToken)
    {
        var proposalType = ProposalType.TeamSpecific;
        var proposal = new ProjectProposal(
            request.Title,
            request.Description,
            proposalType,
            proposedBy: request.ProposedByStudentId,
            proposedByStaff: null);

        await _proposalRepository.AddAsync(proposal, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return proposal.Id;
    }
}

