using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.SubmitDeliverable;

public class SubmitDeliverableCommand : IRequest<Result<Guid>>
{
    public Guid ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string FileLink { get; set; } = string.Empty;
}

