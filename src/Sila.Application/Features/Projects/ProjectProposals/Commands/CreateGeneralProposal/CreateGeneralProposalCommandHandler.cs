using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateGeneralProposal;

internal sealed class CreateGeneralProposalCommandHandler : IRequestHandler<CreateGeneralProposalCommand, Result<Guid>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateGeneralProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        IUniversityStaffRepository staffRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _staffRepository = staffRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateGeneralProposalCommand request, CancellationToken cancellationToken)
    {
        // Verify staff exists (Business Logic validation)
        if (!await _staffRepository.ExistsAsync(request.ProposedByStaffId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Proposal.Staff.NotFound",
                $"Staff with ID {request.ProposedByStaffId} not found.",
                $"The specified staff member does not exist in the system."
            ));
        }

        // Use factory method instead of constructor
        var proposal = ProjectProposal.CreateGeneral(
            request.Title,
            request.Description,
            request.ProposedByStaffId);

        await _proposalRepository.AddAsync(proposal, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(proposal.Id);
    }
}

