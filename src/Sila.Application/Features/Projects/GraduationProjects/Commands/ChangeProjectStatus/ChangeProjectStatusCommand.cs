using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;

public class ChangeProjectStatusCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public string Status { get; set; } = string.Empty;
}

