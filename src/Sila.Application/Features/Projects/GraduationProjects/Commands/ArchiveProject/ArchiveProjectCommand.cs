using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ArchiveProject;

public record ArchiveProjectCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; init; }
    public Guid DepartmentHeadStaffId { get; init; }
}

