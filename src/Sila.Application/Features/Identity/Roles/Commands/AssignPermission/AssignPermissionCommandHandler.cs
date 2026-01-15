using MediatR;
using Sila.Application.Common.Interfaces;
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
    private readonly IAuditService _auditService;

    public AssignPermissionCommandHandler(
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

    public async Task<Result> Handle(AssignPermissionCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleRepository.GetByIdWithPermissionsAsync(request.RoleId, cancellationToken);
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
        
        // Add RolePermission directly to DbContext instead of through Role.AddPermission()
        // This prevents EF Core from trying to update the Role entity unnecessarily
        _unitOfWork.AddChildEntity(rolePermission);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Log audit entry
        await _auditService.LogAsync(
            action: AuditActions.PermissionAssigned,
            targetType: AuditTargetTypes.Role,
            targetId: role.Id,
            targetName: role.Name,
            after: new { PermissionName = permission.Name, PermissionId = permission.Id },
            cancellationToken: cancellationToken);

        return Result.Success();
    }
}
