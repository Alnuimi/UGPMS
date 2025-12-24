using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.ProjectProposals.Commands.SelectProposal;

internal sealed class SelectProposalCommandHandler : IRequestHandler<SelectProposalCommand, Result<Unit>>
{
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;

    public SelectProposalCommandHandler(
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork)
    {
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _projectRepository = projectRepository;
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

        // Check if team already has a project with this proposal
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        var teamProject = allProjects.FirstOrDefault(p => p.TeamId == request.TeamId && p.ProjectProposalId == request.ProposalId);
        
        if (teamProject != null)
        {
            return Result.Failure<Unit>(Error.Conflict(
                "GraduationProject.AlreadyExists",
                $"A graduation project already exists for this team and proposal.",
                "The team has already created a project for this proposal."
            ));
        }

        // Select the proposal
        proposal.Select(request.TeamId);
        _proposalRepository.Update(proposal);

        // Create GraduationProject automatically from the selected proposal
        var projectTitle = ProjectTitle.Create(proposal.Title);
        var project = GraduationProject.CreateFromProposal(
            projectTitle,
            proposal.Description ?? string.Empty,
            proposal.Id,
            request.TeamId
        );

        await _projectRepository.AddAsync(project, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
