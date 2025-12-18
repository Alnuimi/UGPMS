using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

public class RejectInvitationCommand : IRequest<Unit>
{
    public Guid InvitationId { get; set; }
    public Guid StudentId { get; set; }
}

