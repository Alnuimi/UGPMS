using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.CreateTeamProposal;

internal sealed class CreateTeamProposalCommandHandler : IRequestHandler<CreateTeamProposalCommand, Result<Guid>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateTeamProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateTeamProposalCommand request, CancellationToken cancellationToken)
    {
        // Verify student exists (Business Logic validation)
        if (!await _studentRepository.ExistsAsync(request.ProposedByStudentId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Proposal.Student.NotFound",
                $"Student with ID {request.ProposedByStudentId} not found.",
                $"The specified student does not exist in the system."
            ));
        }

        // Use factory method instead of constructor
        var proposal = ProjectProposal.CreateTeamSpecific(
            request.Title,
            request.Description,
            request.ProposedByStudentId);

        await _proposalRepository.AddAsync(proposal, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(proposal.Id);
    }
}

