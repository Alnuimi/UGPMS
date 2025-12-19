using MediatR;
using Sila.Application.Features.Identity.Auth.Dtos;

namespace Sila.Application.Features.Identity.Auth.Queries.GetCurrentUser;

public class GetCurrentUserQuery : IRequest<AuthUserDto>
{
    public Guid UserId { get; set; }
}

