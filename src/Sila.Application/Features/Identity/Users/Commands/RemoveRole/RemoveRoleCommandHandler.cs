using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.RemoveRole;

internal sealed class RemoveRoleCommandHandler : IRequestHandler<RemoveRoleCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuditService _auditService;

    public RemoveRoleCommandHandler(
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        IUnitOfWork unitOfWork,
        IAuditService auditService)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _unitOfWork = unitOfWork;
        _auditService = auditService;
    }

    public async Task<Result> Handle(RemoveRoleCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            return Result.Failure(Error.NotFound(
                "Users.RemoveRole.NotFound",
                $"User with ID {request.UserId} not found",
                "The specified user does not exist in the system."
            ));
        }

        // Check if user has this role
        var userRole = user.UserRoles.FirstOrDefault(ur => ur.RoleId == request.RoleId);
        if (userRole == null)
        {
            return Result.Failure(Error.BusinessRule(
                "Users.RemoveRole.NotAssigned",
                "User does not have this role",
                "The user does not have the specified role assigned."
            ));
        }

        // Get role name for audit log
        var role = await _roleRepository.GetByIdAsync(request.RoleId, cancellationToken);
        var roleName = role?.Name ?? "Unknown";

        user.RemoveRole(request.RoleId);
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Log audit entry
        await _auditService.LogAsync(
            action: AuditActions.UserRoleRemoved,
            targetType: AuditTargetTypes.User,
            targetId: user.Id,
            targetName: user.Username,
            before: new { RoleName = roleName, RoleId = request.RoleId },
            cancellationToken: cancellationToken);

        return Result.Success();
    }
}
