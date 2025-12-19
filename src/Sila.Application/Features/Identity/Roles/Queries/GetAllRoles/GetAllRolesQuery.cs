using MediatR;
using Sila.Application.Features.Identity.Roles.Dtos;

namespace Sila.Application.Features.Identity.Roles.Queries.GetAllRoles;

public class GetAllRolesQuery : IRequest<List<RoleDto>>
{
}

