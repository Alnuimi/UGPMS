using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;

internal sealed class DeleteGraduationProjectCommandHandler : IRequestHandler<DeleteGraduationProjectCommand, Unit>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteGraduationProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(DeleteGraduationProjectCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (project == null)
        {
            throw new KeyNotFoundException($"Project with ID {request.Id} not found.");
        }

        _projectRepository.Delete(project);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

