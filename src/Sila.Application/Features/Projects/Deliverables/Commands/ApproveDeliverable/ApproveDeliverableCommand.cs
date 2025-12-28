using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.ApproveDeliverable;

/// <summary>
/// Command to approve a deliverable with a score
/// </summary>
public class ApproveDeliverableCommand : IRequest<Result<Guid>>
{
    public Guid DeliverableId { get; set; }
    public Guid EvaluatedByStaffId { get; set; }
    public decimal Score { get; set; }
    public string? Comments { get; set; }
}

