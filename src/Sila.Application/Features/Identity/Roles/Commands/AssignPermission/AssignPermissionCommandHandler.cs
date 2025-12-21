using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Commands.AssignPermission;

internal sealed class AssignPermissionCommandHandler : IRequestHandler<AssignPermissionCommand, Result>
{
    private readonly IRoleRepository _roleRepository;
    private readonly IPermissionRepository _permissionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignPermissionCommandHandler(
        IRoleRepository roleRepository,
        IPermissionRepository permissionRepository,
        IUnitOfWork unitOfWork)
    {
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(AssignPermissionCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleRepository.GetByIdAsync(request.RoleId, cancellationToken);
        if (role == null)
        {
            return Result.Failure(Error.NotFound(
                "Roles.AssignPermission.RoleNotFound",
                $"Role with ID {request.RoleId} not found",
                "The specified role does not exist in the system."
            ));
        }

        var permission = await _permissionRepository.GetByIdAsync(request.PermissionId, cancellationToken);
        if (permission == null)
        {
            return Result.Failure(Error.NotFound(
                "Roles.AssignPermission.PermissionNotFound",
                $"Permission with ID {request.PermissionId} not found",
                "The specified permission does not exist in the system."
            ));
        }

        // Check if role already has this permission
        if (role.RolePermissions.Any(rp => rp.PermissionId == request.PermissionId))
        {
            return Result.Failure(Error.Conflict(
                "Roles.AssignPermission.AlreadyAssigned",
                "Role already has this permission",
                $"The role '{role.Name}' already has the permission '{permission.Name}' assigned."
            ));
        }

        var rolePermission = RolePermission.Create(role.Id, permission.Id);
        role.AddPermission(rolePermission);

        _roleRepository.Update(role);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

