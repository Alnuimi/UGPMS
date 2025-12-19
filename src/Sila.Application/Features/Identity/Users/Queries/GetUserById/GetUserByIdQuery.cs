using MediatR;
using Sila.Application.Features.Identity.Users.Dtos;

namespace Sila.Application.Features.Identity.Users.Queries.GetUserById;

public class GetUserByIdQuery : IRequest<UserDetailDto?>
{
    public Guid Id { get; set; }
}

