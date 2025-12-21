using MediatR;
using Sila.Application.Features.Identity.Auth.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Queries.GetCurrentUser;

public class GetCurrentUserQuery : IRequest<Result<AuthUserDto>>
{
    public Guid UserId { get; set; }
}

