using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.StartProject;

public class StartProjectCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid DepartmentHeadId { get; set; }
}
