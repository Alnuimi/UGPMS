using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Roles.Commands.RemovePermission;

internal sealed class RemovePermissionCommandHandler : IRequestHandler<RemovePermissionCommand, Unit>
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

    public async Task<Unit> Handle(RemovePermissionCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleRepository.GetByIdAsync(request.RoleId, cancellationToken);
        if (role == null)
        {
            throw new KeyNotFoundException($"Role with ID {request.RoleId} not found.");
        }

        if (role.IsSystemRole)
        {
            throw new InvalidOperationException("Cannot modify permissions of system role");
        }

        role.RemovePermission(request.PermissionId);
        _roleRepository.Update(role);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

