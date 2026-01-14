using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CompleteProject;

public record CompleteProjectCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; init; }
    public Guid StudentId { get; init; }
}

