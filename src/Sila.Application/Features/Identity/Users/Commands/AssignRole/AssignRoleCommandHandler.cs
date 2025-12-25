using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.AssignRole;

internal sealed class AssignRoleCommandHandler : IRequestHandler<AssignRoleCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AssignRoleCommandHandler(
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(AssignRoleCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            return Result.Failure(Error.NotFound(
                "Users.AssignRole.UserNotFound",
                $"User with ID {request.UserId} not found",
                "The specified user does not exist in the system."
            ));
        }
        
        var role = await _roleRepository.GetByIdAsync(request.RoleId, cancellationToken);
        if (role == null)
        {
            return Result.Failure(Error.NotFound(
                "Users.AssignRole.RoleNotFound",
                $"Role with ID {request.RoleId} not found",
                "The specified role does not exist in the system."
            ));
        }

        // Check if user already has this role
        if (user.UserRoles.Any(ur => ur.RoleId == request.RoleId))
        {
            return Result.Failure(Error.Conflict(
                "Users.AssignRole.AlreadyAssigned",
                "User already has this role",
                $"The user already has the role '{role.Name}' assigned."
            ));
        }

        var userRole = UserRole.Create(user.Id, role.Id);
        user.AddRole(userRole);

        // Explicitly update the user to ensure new UserRole is marked as Added
        // This is necessary to prevent EF Core from trying to UPDATE instead of INSERT
        _userRepository.Update(user);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

