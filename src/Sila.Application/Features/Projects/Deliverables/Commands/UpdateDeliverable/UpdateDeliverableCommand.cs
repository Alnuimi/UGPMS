using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Commands.UpdateDeliverable;

public class UpdateDeliverableCommand : IRequest<Result<Unit>>
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string FileLink { get; set; } = string.Empty;
}

