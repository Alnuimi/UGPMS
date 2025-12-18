using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;

public class ApproveJoinRequestCommand : IRequest<Unit>
{
    public Guid TeamId { get; set; }
    public Guid RequestId { get; set; }
    public string? Message { get; set; }
}

