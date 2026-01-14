using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;

internal sealed class ChangeProjectStatusCommandHandler : IRequestHandler<ChangeProjectStatusCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ChangeProjectStatusCommandHandler(
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(ChangeProjectStatusCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        // Validate status format
        if (!ProjectStatus.IsValid(request.Status))
        {
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.Status.Invalid",
                $"Invalid project status: {request.Status}",
                "Valid status values are: Draft, Submitted, UnderReview, Approved, Rejected, Defended, Completed, Archived."
            ));
        }

        var newStatus = ProjectStatus.FromString(request.Status);
        
        // If transitioning to Completed, automatically archive the project
        if (newStatus == ProjectStatus.Completed)
        {
            project.Archive(); // Automatic transition to Archived
        }
        else
        {
            // Check if status transition is valid
            if (!project.Status.CanTransitionTo(newStatus))
            {
                return Result.Failure<Unit>(Error.BusinessRule(
                    "GraduationProject.Status.Transition.Invalid",
                    $"Cannot transition from {project.Status.Value} to {newStatus.Value}",
                    "The requested status transition is not allowed based on the current project status."
                ));
            }

            project.ChangeStatus(newStatus);
        }
        
        _projectRepository.Update(project);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

