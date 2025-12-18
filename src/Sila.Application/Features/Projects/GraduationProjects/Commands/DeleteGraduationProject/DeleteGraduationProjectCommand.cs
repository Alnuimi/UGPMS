using MediatR;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;

public class DeleteGraduationProjectCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}

