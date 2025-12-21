using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetProjectDeliverables;

public class GetProjectDeliverablesQuery : IRequest<Result<List<DeliverableDto>>>
{
    public Guid ProjectId { get; set; }
}

