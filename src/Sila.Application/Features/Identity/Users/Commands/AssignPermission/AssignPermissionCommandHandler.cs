using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.Users.Commands.AssignPermission;

internal sealed class AssignPermissionCommandHandler : IRequestHandler<AssignPermissionCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IPermissionRepository _permissionRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuditService _auditService;
    private readonly ILogger<AssignPermissionCommandHandler> _logger;

    public AssignPermissionCommandHandler(
        IUserRepository userRepository,
        IPermissionRepository permissionRepository,
        IUnitOfWork unitOfWork,
        IAuditService auditService,
        ILogger<AssignPermissionCommandHandler> logger)
    {
        _userRepository = userRepository;
        _permissionRepository = permissionRepository;
        _unitOfWork = unitOfWork;
        _auditService = auditService;
        _logger = logger;
    }

    public async Task<Result> Handle(AssignPermissionCommand request, CancellationToken cancellationToken)
    {
        // Validate user exists
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            _logger.LogWarning("User not found for ID: {UserId}", request.UserId);
            return Result.Failure(Error.NotFound(
                "Users.AssignPermission.UserNotFound",
                $"User with ID {request.UserId} not found",
                "The specified user does not exist in the system."
            ));
        }
        
        // Validate permission exists
        var permission = await _permissionRepository.GetByIdAsync(request.PermissionId, cancellationToken);
        if (permission == null)
        {
            _logger.LogWarning("Permission not found for ID: {PermissionId}", request.PermissionId);
            return Result.Failure(Error.NotFound(
                "Users.AssignPermission.PermissionNotFound",
                $"Permission with ID {request.PermissionId} not found",
                "The specified permission does not exist in the system."
            ));
        }

        // Check if user already has this permission directly
        var hasPermission = await _userRepository.HasDirectPermissionAsync(request.UserId, request.PermissionId, cancellationToken);
        if (hasPermission)
        {
            _logger.LogWarning("User {UserId} already has permission {PermissionId}", request.UserId, request.PermissionId);
            return Result.Failure(Error.Conflict(
                "Users.AssignPermission.AlreadyAssigned",
                "User already has this permission",
                $"The user already has the permission '{permission.Name}' assigned directly."
            ));
        }

        // Create and add UserPermission directly to DbContext
        var userPermission = UserPermission.Create(request.UserId, permission.Id);
        await _userRepository.AddUserPermissionAsync(userPermission, cancellationToken);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Log audit entry
        await _auditService.LogAsync(
            action: AuditActions.UserPermissionAssigned,
            targetType: AuditTargetTypes.User,
            targetId: user.Id,
            targetName: user.Username,
            after: new { PermissionName = permission.Name, PermissionId = permission.Id },
            cancellationToken: cancellationToken);

        _logger.LogInformation("Permission {PermissionName} assigned to user {UserId}", permission.Name, request.UserId);

        return Result.Success();
    }
}
