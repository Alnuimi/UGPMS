using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.RemovePermission;

public class RemovePermissionCommand : IRequest<Result>
{
    public Guid UserId { get; set; }
    public Guid PermissionId { get; set; }
}

