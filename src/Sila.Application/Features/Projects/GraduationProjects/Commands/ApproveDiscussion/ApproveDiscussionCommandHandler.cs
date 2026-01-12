using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveDiscussion;

internal sealed class ApproveDiscussionCommandHandler : IRequestHandler<ApproveDiscussionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ApproveDiscussionCommandHandler> _logger;

    public ApproveDiscussionCommandHandler(
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork,
        ILogger<ApproveDiscussionCommandHandler> logger)
    {
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Unit>> Handle(ApproveDiscussionCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        var committee = project.DiscussionCommittees.FirstOrDefault(c => c.Id == request.DiscussionId);
        if (committee == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "DiscussionCommittee.NotFound",
                $"Discussion committee with ID {request.DiscussionId} not found.",
                "The specified discussion committee does not exist for this project."
            ));
        }

        try
        {
            // Approve discussion
            // This will raise DiscussionApprovedEvent which will be handled by DiscussionApprovedEventHandler
            project.ApproveDiscussion(request.DiscussionId, request.ApprovedBy);
            
            // DO NOT change project status - keep it as InProgress
            // The project should remain InProgress to maintain the workflow stages
            // The presence of an approved discussion is enough to show the scheduleDiscussion step
            
            _projectRepository.Update(project);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Approved discussion {DiscussionId} for project {ProjectId}. Notifications will be sent via DiscussionApprovedEvent.",
                request.DiscussionId,
                request.ProjectId);

            return Result.Success(Unit.Value);
        }
        catch (InvalidOperationException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ApproveDiscussion.InvalidStatus",
                ex.Message,
                "The discussion cannot be approved in its current status."
            ));
        }
        catch(Exception ex)
        {
            throw;
        }
    }
}

