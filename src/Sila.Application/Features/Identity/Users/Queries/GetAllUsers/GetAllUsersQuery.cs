using MediatR;
using Sila.Application.Features.Identity.Users.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Queries.GetAllUsers;

public class GetAllUsersQuery : IRequest<Result<List<UserDto>>>
{
}

