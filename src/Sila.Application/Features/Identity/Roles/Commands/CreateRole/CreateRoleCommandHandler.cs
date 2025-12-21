using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Roles.Commands.CreateRole;

internal sealed class CreateRoleCommandHandler : IRequestHandler<CreateRoleCommand, Guid>
{
    private readonly IRoleRepository _roleRepository;
    private readonly IPermissionRepository _permissionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateRoleCommandHandler(
        IRoleRepository roleRepository,
        IPermissionRepository permissionRepository,
        IUnitOfWork unitOfWork)
    {
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(CreateRoleCommand request, CancellationToken cancellationToken)
    {
        // Check if role name exists
        if (await _roleRepository.NameExistsAsync(request.Name, cancellationToken))
        {
            throw new InvalidOperationException("Role name already exists");
        }

        // Create role
        // Use factory method instead of constructor
        var role = Role.Create(request.Name, request.Description, request.IsSystemRole);

        // Assign permissions
        foreach (var permissionId in request.PermissionIds)
        {
            var permission = await _permissionRepository.GetByIdAsync(permissionId, cancellationToken);
            if (permission != null)
            {
                var rolePermission = RolePermission.Create(role.Id, permission.Id);
                role.AddPermission(rolePermission);
            }
        }

        await _roleRepository.AddAsync(role, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return role.Id;
    }
}

