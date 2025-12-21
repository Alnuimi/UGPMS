using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.UpdateGraduationProject;

internal sealed class UpdateGraduationProjectCommandHandler : IRequestHandler<UpdateGraduationProjectCommand, Unit>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateGraduationProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(UpdateGraduationProjectCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (project == null)
        {
            throw new KeyNotFoundException($"Project with ID {request.Id} not found.");
        }

        var title = ProjectTitle.Create(request.Title);
        project.UpdateTitle(title);
        project.UpdateDescription(request.Description);

        _projectRepository.Update(project);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

