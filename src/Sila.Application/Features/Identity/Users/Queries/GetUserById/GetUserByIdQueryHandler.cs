using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Identity.Users.Dtos;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Users.Queries.GetUserById;

internal sealed class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, UserDetailDto?>
{
    private readonly IUserRepository _userRepository;
    private readonly IPermissionService _permissionService;

    public GetUserByIdQueryHandler(
        IUserRepository userRepository,
        IPermissionService permissionService)
    {
        _userRepository = userRepository;
        _permissionService = permissionService;
    }

    public async Task<UserDetailDto?> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.Id, cancellationToken);
        if (user == null)
        {
            return null;
        }

        var roles = await _permissionService.GetUserRolesAsync(user.Id, cancellationToken);
        var permissions = await _permissionService.GetUserPermissionsAsync(user.Id, cancellationToken);

        return new UserDetailDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber,
            UserType = user.UserType.Value,
            StudentId = user.StudentId,
            StaffId = user.StaffId,
            IsEmailVerified = user.IsEmailVerified,
            IsWhatsAppVerified = user.IsWhatsAppVerified,
            IsActive = user.IsActive,
            IsLocked = user.IsLocked,
            LockedUntil = user.LockedUntil,
            LastLoginDate = user.LastLoginDate,
            Roles = roles,
            Permissions = permissions
        };
    }
}

