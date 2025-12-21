using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;

internal sealed class CreateGraduationProjectCommandHandler : IRequestHandler<CreateGraduationProjectCommand, Result<Guid>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateGraduationProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        ITeamRepository teamRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _teamRepository = teamRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateGraduationProjectCommand request, CancellationToken cancellationToken)
    {
        // Business Logic validation: Either TeamId or StudentId must be provided
        if (!request.TeamId.HasValue && !request.StudentId.HasValue)
        {
            return Result.Failure<Guid>(Error.Validation(
                "GraduationProject.TeamOrStudent.Required",
                "Either Team ID or Student ID must be provided",
                "A graduation project must be assigned to either a team or a student."
            ));
        }

        // If TeamId is provided, verify team exists
        if (request.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(request.TeamId.Value, cancellationToken);
            if (team == null)
            {
                return Result.Failure<Guid>(Error.NotFound(
                    "GraduationProject.Team.NotFound",
                    $"Team with ID {request.TeamId.Value} not found.",
                    $"The specified team does not exist in the system."
                ));
            }

            // Check if team already has a project
            if (team.ProjectId.HasValue)
            {
                return Result.Failure<Guid>(Error.Conflict(
                    "GraduationProject.Team.AlreadyHasProject",
                    $"Team with ID {request.TeamId.Value} already has a project assigned.",
                    $"The team is already assigned to another graduation project."
                ));
            }
        }
        else if (request.StudentId.HasValue)
        {
            // If StudentId is provided (deprecated), verify student exists
            var student = await _studentRepository.GetByIdAsync(request.StudentId.Value, cancellationToken);
            if (student == null)
            {
                return Result.Failure<Guid>(Error.NotFound(
                    "GraduationProject.Student.NotFound",
                    $"Student with ID {request.StudentId.Value} not found.",
                    $"The specified student does not exist in the system."
                ));
            }
        }

        // Create project title
        var title = ProjectTitle.Create(request.Title);

        // Use factory method - prefer TeamId over StudentId
        GraduationProject project;
        if (request.TeamId.HasValue)
        {
            project = request.ProjectProposalId.HasValue
                ? GraduationProject.CreateFromProposal(title, request.Description, request.ProjectProposalId.Value, request.TeamId.Value)
                : GraduationProject.CreateForTeam(title, request.Description, request.TeamId.Value);
        }
        else
        {
            // Deprecated: Use CreateForStudent only if StudentId is provided
            project = GraduationProject.CreateForStudent(title, request.Description, request.StudentId!.Value);
        }

        await _projectRepository.AddAsync(project, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(project.Id);
    }
}

