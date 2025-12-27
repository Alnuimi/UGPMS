using MediatR;
using Sila.Application.Features.Identity.Permissions.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Permissions.Queries.GetAllPermissions;

public record GetAllPermissionsQuery : IRequest<Result<List<PermissionDto>>>;

