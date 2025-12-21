using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeSupervisor;

public class ProposeSupervisorCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid SupervisorStaffId { get; set; }
}
