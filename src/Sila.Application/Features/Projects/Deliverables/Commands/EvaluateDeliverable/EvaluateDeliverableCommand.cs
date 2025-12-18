using MediatR;

namespace Sila.Application.Features.Projects.Deliverables.Commands.EvaluateDeliverable;

public class EvaluateDeliverableCommand : IRequest<Guid>
{
    public Guid DeliverableId { get; set; }
    public Guid EvaluatedByStaffId { get; set; }
    public decimal? Score { get; set; }
    public string Comments { get; set; } = string.Empty;
}

