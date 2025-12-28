using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.RejectDeliverable;

/// <summary>
/// Command to reject a deliverable
/// </summary>
public class RejectDeliverableCommand : IRequest<Result<Guid>>
{
    public Guid DeliverableId { get; set; }
    public Guid EvaluatedByStaffId { get; set; }
    public string Comments { get; set; } = string.Empty;
}

