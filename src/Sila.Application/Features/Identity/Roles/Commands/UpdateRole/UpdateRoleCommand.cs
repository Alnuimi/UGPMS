using MediatR;

namespace Sila.Application.Features.Identity.Roles.Commands.UpdateRole;

public class UpdateRoleCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
    public string Description { get; set; } = string.Empty;
}

