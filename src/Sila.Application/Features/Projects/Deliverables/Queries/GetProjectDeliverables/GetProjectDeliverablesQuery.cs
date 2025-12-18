using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetProjectDeliverables;

public class GetProjectDeliverablesQuery : IRequest<List<DeliverableDto>>
{
    public Guid ProjectId { get; set; }
}

