namespace Sila.Application.Features.SystemHealth.Dtos;

public class UsersOverviewDto
{
    public int TotalUsers { get; init; }
    public int SuspendedUsers { get; init; }
    public int InactiveUsers { get; init; }
    public int ActiveAdmins { get; init; }
}

