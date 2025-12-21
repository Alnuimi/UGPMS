using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Commands.RemovePermission;

internal sealed class RemovePermissionCommandHandler : IRequestHandler<RemovePermissionCommand, Result>
{
    private readonly IRoleRepository _roleRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RemovePermissionCommandHandler(
        IRoleRepository roleRepository,
        IUnitOfWork unitOfWork)
    {
        _roleRepository = roleRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(RemovePermissionCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleRepository.GetByIdAsync(request.RoleId, cancellationToken);
        if (role == null)
        {
            return Result.Failure(Error.NotFound(
                "Roles.RemovePermission.NotFound",
                $"Role with ID {request.RoleId} not found",
                "The specified role does not exist in the system."
            ));
        }

        if (role.IsSystemRole)
        {
            return Result.Failure(Error.BusinessRule(
                "Roles.RemovePermission.SystemRole",
                "Cannot modify permissions of system role",
                "System roles cannot have their permissions modified."
            ));
        }

        // Check if role has this permission
        if (!role.RolePermissions.Any(rp => rp.PermissionId == request.PermissionId))
        {
            return Result.Failure(Error.BusinessRule(
                "Roles.RemovePermission.NotAssigned",
                "Role does not have this permission",
                "The role does not have the specified permission assigned."
            ));
        }

        role.RemovePermission(request.PermissionId);
        _roleRepository.Update(role);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

