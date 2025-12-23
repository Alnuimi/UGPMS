using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AcceptInvitation;

public class AcceptInvitationCommand : IRequest<Result<Unit>>
{
    public Guid InvitationId { get; set; }
    public Guid StudentId { get; set; } // سيتم تعيينه من JWT token في Controller
}

