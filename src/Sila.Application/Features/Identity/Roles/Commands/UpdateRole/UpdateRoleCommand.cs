using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Commands.UpdateRole;

public class UpdateRoleCommand : IRequest<Result>
{
    public Guid Id { get; set; }
    public string Description { get; set; } = string.Empty;
}

