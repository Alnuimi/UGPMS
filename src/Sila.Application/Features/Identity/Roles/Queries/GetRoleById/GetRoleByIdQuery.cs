using MediatR;
using Sila.Application.Features.Identity.Roles.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Roles.Queries.GetRoleById;

public class GetRoleByIdQuery : IRequest<Result<RoleDetailDto>>
{
    public Guid Id { get; set; }
}

