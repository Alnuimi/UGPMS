using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Commands.RemovePermission;

internal sealed class RemovePermissionCommandHandler : IRequestHandler<RemovePermissionCommand, Result>
{
    private readonly IRoleRepository _roleRepository;
    private readonly IPermissionRepository _permissionRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuditService _auditService;

    public RemovePermissionCommandHandler(
        IRoleRepository roleRepository,
        IPermissionRepository permissionRepository,
        IUnitOfWork unitOfWork,
        IAuditService auditService)
    {
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
        _unitOfWork = unitOfWork;
        _auditService = auditService;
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

        // Get permission name for audit log
        var permission = await _permissionRepository.GetByIdAsync(request.PermissionId, cancellationToken);
        var permissionName = permission?.Name ?? "Unknown";

        role.RemovePermission(request.PermissionId);
        _roleRepository.Update(role);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Log audit entry
        await _auditService.LogAsync(
            action: AuditActions.PermissionRemoved,
            targetType: AuditTargetTypes.Role,
            targetId: role.Id,
            targetName: role.Name,
            before: new { PermissionName = permissionName, PermissionId = request.PermissionId },
            cancellationToken: cancellationToken);

        return Result.Success();
    }
}
