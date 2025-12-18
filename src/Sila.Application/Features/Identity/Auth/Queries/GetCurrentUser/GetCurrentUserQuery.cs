using MediatR;
using Sila.Application.Features.Identity.Auth.Commands.Login;

namespace Sila.Application.Features.Identity.Auth.Queries.GetCurrentUser;

public class GetCurrentUserQuery : IRequest<UserDto>
{
    public Guid UserId { get; set; }
}

