using MediatR;
using Sila.Application.Features.Identity.Users.Dtos;

namespace Sila.Application.Features.Identity.Users.Queries.GetAllUsers;

public class GetAllUsersQuery : IRequest<List<UserDto>>
{
}

