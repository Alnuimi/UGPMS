using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;

public class CreateGraduationProjectCommandHandler : IRequestHandler<CreateGraduationProjectCommand, Guid>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateGraduationProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(CreateGraduationProjectCommand request, CancellationToken cancellationToken)
    {
        // Verify student exists
        var student = await _studentRepository.GetByIdAsync(request.StudentId, cancellationToken);
        if (student == null)
        {
            throw new KeyNotFoundException($"Student with ID {request.StudentId} not found.");
        }

        var title = ProjectTitle.Create(request.Title);
        // Use factory method instead of constructor (deprecated - use CreateForTeam instead)
        var project = GraduationProject.CreateForStudent(title, request.Description, request.StudentId);

        await _projectRepository.AddAsync(project, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return project.Id;
    }
}

