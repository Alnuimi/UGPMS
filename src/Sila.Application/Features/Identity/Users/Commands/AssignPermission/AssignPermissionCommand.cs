using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.AssignPermission;

public class AssignPermissionCommand : IRequest<Result>
{
    public Guid UserId { get; set; }
    public Guid PermissionId { get; set; }
}

