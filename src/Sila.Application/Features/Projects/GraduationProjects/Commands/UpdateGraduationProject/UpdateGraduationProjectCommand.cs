using MediatR;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.UpdateGraduationProject;

public class UpdateGraduationProjectCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

