using MediatR;
using Sila.Application.Features.Identity.Roles.Dtos;

namespace Sila.Application.Features.Identity.Roles.Queries.GetRoleById;

public class GetRoleByIdQuery : IRequest<RoleDetailDto?>
{
    public Guid Id { get; set; }
}

