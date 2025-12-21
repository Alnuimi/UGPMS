using MediatR;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetAllProposals;

internal sealed class GetAllProposalsQueryHandler : IRequestHandler<GetAllProposalsQuery, List<ProjectProposalDto>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetAllProposalsQueryHandler(
        IProjectProposalRepository proposalRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _proposalRepository = proposalRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<List<ProjectProposalDto>> Handle(GetAllProposalsQuery request, CancellationToken cancellationToken)
    {
        var proposals = await _proposalRepository.GetAllAsync(cancellationToken);
        var students = await _studentRepository.GetAllAsync(cancellationToken);
        var staff = await _staffRepository.GetAllAsync(cancellationToken);

        return proposals.Select(p => new ProjectProposalDto
        {
            Id = p.Id,
            Title = p.Title,
            Description = p.Description,
            ProposalType = p.ProposalType.Value,
            Status = p.Status.Value,
            ProposedBy = p.ProposedBy,
            ProposedByName = p.ProposedBy.HasValue ? students.FirstOrDefault(s => s.Id == p.ProposedBy.Value)?.Name : null,
            ProposedByStaff = p.ProposedByStaff,
            ProposedByStaffName = p.ProposedByStaff.HasValue ? staff.FirstOrDefault(s => s.Id == p.ProposedByStaff.Value)?.Name : null,
            AssignedTeamId = p.AssignedTeamId,
            CreatedDate = p.CreatedDate
        }).ToList();
    }
}

