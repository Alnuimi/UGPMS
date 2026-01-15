using MediatR;
using Sila.Application.Features.SystemHealth.Dtos;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.SystemHealth.Querys;

internal sealed class GetUsersOverviewQueryHandler
    : IRequestHandler<GetUsersOverviewQuery, Result<UsersOverviewDto>>
{
    private readonly IUserRepository _userRepository;

    public GetUsersOverviewQueryHandler(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<Result<UsersOverviewDto>> Handle(
        GetUsersOverviewQuery request,
        CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var usersList = users.ToList();

        var totalUsers = usersList.Count;
        var suspendedUsers = usersList.Count(u => u.IsLocked);
        var inactiveUsers = usersList.Count(u => !u.IsActive);
        var activeAdmins = usersList.Count(u => 
            u.UserType == UserType.Admin && u.IsActive);

        var usersOverview = new UsersOverviewDto
        {
            TotalUsers = totalUsers,
            SuspendedUsers = suspendedUsers,
            InactiveUsers = inactiveUsers,
            ActiveAdmins = activeAdmins
        };

        return Result.Success(usersOverview);
    }
}

