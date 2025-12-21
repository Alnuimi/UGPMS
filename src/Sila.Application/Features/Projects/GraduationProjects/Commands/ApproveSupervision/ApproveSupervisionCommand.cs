using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveSupervision;

public class ApproveSupervisionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid SupervisorStaffId { get; set; }
}
