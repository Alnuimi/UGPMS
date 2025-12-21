using MediatR;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Deliverables.Queries.GetDeliverableById;

public class GetDeliverableByIdQuery : IRequest<Result<DeliverableDto>>
{
    public Guid Id { get; set; }
}

