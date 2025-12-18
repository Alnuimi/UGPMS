using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectJoinRequest;

public class RejectJoinRequestCommand : IRequest<Unit>
{
    public Guid TeamId { get; set; }
    public Guid RequestId { get; set; }
    public string? Message { get; set; }
}

