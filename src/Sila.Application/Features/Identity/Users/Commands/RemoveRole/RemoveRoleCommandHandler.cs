using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.RemoveRole;

internal sealed class RemoveRoleCommandHandler : IRequestHandler<RemoveRoleCommand, Result>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RemoveRoleCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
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
        if (!user.UserRoles.Any(ur => ur.RoleId == request.RoleId))
        {
            return Result.Failure(Error.BusinessRule(
                "Users.RemoveRole.NotAssigned",
                "User does not have this role",
                "The user does not have the specified role assigned."
            ));
        }

        user.RemoveRole(request.RoleId);
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

