using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetProposalById;

internal sealed class GetProposalByIdQueryHandler : IRequestHandler<GetProposalByIdQuery, Result<ProjectProposalDto>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetProposalByIdQueryHandler(
        IProjectProposalRepository proposalRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _proposalRepository = proposalRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<ProjectProposalDto>> Handle(GetProposalByIdQuery request, CancellationToken cancellationToken)
    {
        var proposal = await _proposalRepository.GetByIdAsync(request.Id, cancellationToken);
        if (proposal == null)
        {
            return Result.Failure<ProjectProposalDto>(Error.NotFound(
                "ProjectProposal.NotFound",
                $"Proposal with ID {request.Id} not found.",
                "The specified project proposal does not exist in the system."
            ));
        }

        string? proposedByName = null;
        string? proposedByStaffName = null;

        if (proposal.ProposedBy.HasValue)
        {
            var student = await _studentRepository.GetByIdAsync(proposal.ProposedBy.Value, cancellationToken);
            proposedByName = student?.Name;
        }

        if (proposal.ProposedByStaff.HasValue)
        {
            var staff = await _staffRepository.GetByIdAsync(proposal.ProposedByStaff.Value, cancellationToken);
            proposedByStaffName = staff?.Name;
        }

        var dto = new ProjectProposalDto
        {
            Id = proposal.Id,
            Title = proposal.Title,
            Description = proposal.Description,
            ProposalType = proposal.ProposalType.Value,
            Status = proposal.Status.Value,
            ProposedBy = proposal.ProposedBy,
            ProposedByName = proposedByName,
            ProposedByStaff = proposal.ProposedByStaff,
            ProposedByStaffName = proposedByStaffName,
            AssignedTeamId = proposal.AssignedTeamId,
            CreatedDate = proposal.CreatedDate
        };

        return Result.Success(dto);
    }
}

