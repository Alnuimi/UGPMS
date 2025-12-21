using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;

internal sealed class ChangeProjectStatusCommandHandler : IRequestHandler<ChangeProjectStatusCommand, Unit>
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

    public async Task<Unit> Handle(ChangeProjectStatusCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        
        if (project == null)
        {
            throw new KeyNotFoundException($"Project with ID {request.ProjectId} not found.");
        }

        var newStatus = ProjectStatus.FromString(request.Status);
        project.ChangeStatus(newStatus);
        
        _projectRepository.Update(project);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

