using MediatR;
using Sila.Application.Features.Identity.Users.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Queries.GetUserById;

public class GetUserByIdQuery : IRequest<Result<UserDetailDto>>
{
    public Guid Id { get; set; }
}

