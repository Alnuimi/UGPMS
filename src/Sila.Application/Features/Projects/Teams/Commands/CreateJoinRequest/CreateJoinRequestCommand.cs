using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;

public class CreateJoinRequestCommand : IRequest<Guid>
{
    public Guid TeamId { get; set; }
    public Guid StudentId { get; set; }
    public string JoinLink { get; set; } = string.Empty;
}

