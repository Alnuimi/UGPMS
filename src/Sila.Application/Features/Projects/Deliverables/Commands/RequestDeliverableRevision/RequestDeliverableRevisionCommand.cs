using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.RequestDeliverableRevision;

/// <summary>
/// Command to request revision for a deliverable
/// </summary>
public class RequestDeliverableRevisionCommand : IRequest<Result<Guid>>
{
    public Guid DeliverableId { get; set; }
    public Guid EvaluatedByStaffId { get; set; }
    public string Comments { get; set; } = string.Empty;
}

