using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.RejectSupervision;

public class RejectSupervisionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid SupervisorStaffId { get; set; }
    public string? Reason { get; set; }
}
