using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;

public class ApproveJoinRequestCommand : IRequest<Result<Unit>>
{
    public Guid TeamId { get; set; }
    public Guid RequestId { get; set; }
    public string? Message { get; set; }
}

