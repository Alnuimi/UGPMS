using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Commands.RemovePermission;

public class RemovePermissionCommand : IRequest<Result>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }
}

