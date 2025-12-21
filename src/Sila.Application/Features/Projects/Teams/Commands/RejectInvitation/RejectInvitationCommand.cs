using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;

public class RejectInvitationCommand : IRequest<Result<Unit>>
{
    public Guid InvitationId { get; set; }
    public Guid StudentId { get; set; }
}

