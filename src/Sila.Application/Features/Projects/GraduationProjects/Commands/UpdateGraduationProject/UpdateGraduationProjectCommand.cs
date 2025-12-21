using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.UpdateGraduationProject;

public class UpdateGraduationProjectCommand : IRequest<Result<Unit>>
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

