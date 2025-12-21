using MediatR;
using Sila.Application.Features.Identity.Users.Dtos;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Queries.GetAllUsers;

internal sealed class GetAllUsersQueryHandler : IRequestHandler<GetAllUsersQuery, Result<List<UserDto>>>
{
    private readonly IUserRepository _userRepository;

    public GetAllUsersQueryHandler(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<Result<List<UserDto>>> Handle(GetAllUsersQuery request, CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var userRoleNames = await _userRepository.GetAllUsersRoleNamesAsync(cancellationToken);
        var result = new List<UserDto>();

        foreach (var user in users)
        {
            var roles = userRoleNames.TryGetValue(user.Id, out var roleList) ? roleList : new List<string>();
            result.Add(new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                UserType = user.UserType.Value,
                IsEmailVerified = user.IsEmailVerified,
                IsWhatsAppVerified = user.IsWhatsAppVerified,
                IsActive = user.IsActive,
                IsLocked = user.IsLocked,
                LockedUntil = user.LockedUntil,
                LastLoginDate = user.LastLoginDate,
                Roles = roles
            });
        }

        return Result.Success(result);
    }
}

