using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetDeliverableById;

public class GetDeliverableByIdQuery : IRequest<DeliverableDto>
{
    public Guid Id { get; set; }
}

