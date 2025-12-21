using MediatR;
using Sila.Application.Features.Identity.Roles.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Queries.GetAllRoles;

public class GetAllRolesQuery : IRequest<Result<List<RoleDto>>>
{
}

