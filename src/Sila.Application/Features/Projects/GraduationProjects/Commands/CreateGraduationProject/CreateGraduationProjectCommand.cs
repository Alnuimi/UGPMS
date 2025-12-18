using MediatR;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;

public class CreateGraduationProjectCommand : IRequest<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid StudentId { get; set; }
}

