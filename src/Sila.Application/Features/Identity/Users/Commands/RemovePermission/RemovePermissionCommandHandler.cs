using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.RemovePermission;

internal sealed class RemovePermissionCommandHandler : IRequestHandler<RemovePermissionCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IPermissionRepository _permissionRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuditService _auditService;

    public RemovePermissionCommandHandler(
        IUserRepository userRepository,
        IPermissionRepository permissionRepository,
        IUnitOfWork unitOfWork,
        IAuditService auditService)
    {
        _userRepository = userRepository;
        _permissionRepository = permissionRepository;
        _unitOfWork = unitOfWork;
        _auditService = auditService;
    }

    public async Task<Result> Handle(RemovePermissionCommand request, CancellationToken cancellationToken)
    {
        // Validate user exists
        var user = await _userRepository.GetByIdWithRolesAndPermissionsAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            return Result.Failure(Error.NotFound(
                "Users.RemovePermission.NotFound",
                $"User with ID {request.UserId} not found",
                "The specified user does not exist in the system."
            ));
        }

        // Find the permission in user's direct permissions
        var userPermission = user.UserPermissions.FirstOrDefault(up => up.PermissionId == request.PermissionId);
        if (userPermission == null)
        {
            return Result.Failure(Error.BusinessRule(
                "Users.RemovePermission.NotAssigned",
                "User does not have this permission",
                "The user does not have the specified permission assigned directly."
            ));
        }

        // Get permission name for audit log
        var permission = await _permissionRepository.GetByIdAsync(request.PermissionId, cancellationToken);
        var permissionName = permission?.Name ?? "Unknown";

        // Remove the UserPermission directly from DbContext
        _userRepository.RemoveUserPermission(userPermission);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Log audit entry
        await _auditService.LogAsync(
            action: AuditActions.UserPermissionRemoved,
            targetType: AuditTargetTypes.User,
            targetId: user.Id,
            targetName: user.Username,
            before: new { PermissionName = permissionName, PermissionId = request.PermissionId },
            cancellationToken: cancellationToken);

        return Result.Success();
    }
}
