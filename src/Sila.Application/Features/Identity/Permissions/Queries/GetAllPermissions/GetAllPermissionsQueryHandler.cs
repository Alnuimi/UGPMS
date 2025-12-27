using MediatR;
using Sila.Application.Features.Identity.Permissions.Dtos;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Permissions.Queries.GetAllPermissions;

internal sealed class GetAllPermissionsQueryHandler : IRequestHandler<GetAllPermissionsQuery, Result<List<PermissionDto>>>
{
    private readonly IPermissionRepository _permissionRepository;

    public GetAllPermissionsQueryHandler(IPermissionRepository permissionRepository)
    {
        _permissionRepository = permissionRepository;
    }

    public async Task<Result<List<PermissionDto>>> Handle(GetAllPermissionsQuery request, CancellationToken cancellationToken)
    {
        var permissions = await _permissionRepository.GetAllAsync(cancellationToken);
        
        var result = permissions.Select(p => new PermissionDto
        {
            Id = p.Id,
            Name = p.Name,
            ArabicName = p.Description, // Description contains Arabic name based on seeding
            Category = p.Category
        }).ToList();

        return Result.Success(result);
    }
}

