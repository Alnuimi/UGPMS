using AutoMapper;
using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Identity.Auth.Commands.Login;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Auth.Queries.GetCurrentUser;

public class GetCurrentUserQueryHandler : IRequestHandler<GetCurrentUserQuery, UserDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IPermissionService _permissionService;

    public GetCurrentUserQueryHandler(
        IUserRepository userRepository,
        IPermissionService permissionService)
    {
        _userRepository = userRepository;
        _permissionService = permissionService;
    }

    public async Task<UserDto> Handle(GetCurrentUserQuery request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdWithRolesAndPermissionsAsync(request.UserId, cancellationToken);
        if (user == null)
        {
            throw new KeyNotFoundException("User not found");
        }

        var roles = await _permissionService.GetUserRolesAsync(user.Id);
        var permissions = await _permissionService.GetUserPermissionsAsync(user.Id);

        return new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            UserType = user.UserType.Value,
            IsEmailVerified = user.IsEmailVerified,
            IsWhatsAppVerified = user.IsWhatsAppVerified,
            Roles = roles,
            Permissions = permissions
        };
    }
}

