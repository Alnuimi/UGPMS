using MediatR;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;

public class ChangeProjectStatusCommand : IRequest<Unit>
{
    public Guid ProjectId { get; set; }
    public string Status { get; set; } = string.Empty;
}

