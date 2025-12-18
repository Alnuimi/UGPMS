using MediatR;

namespace Sila.Application.Features.Projects.Teams.Commands.InviteMember;

public class InviteMemberCommand : IRequest<Guid>
{
    public Guid TeamId { get; set; }
    public string? StudentNumber { get; set; }
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
}

