using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;

internal sealed class DeleteGraduationProjectCommandHandler : IRequestHandler<DeleteGraduationProjectCommand, Result<Unit>>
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

    public async Task<Result<Unit>> Handle(DeleteGraduationProjectCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.Id} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        _projectRepository.Delete(project);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}

