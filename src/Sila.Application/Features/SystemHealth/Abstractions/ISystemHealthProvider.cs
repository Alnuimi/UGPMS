namespace Sila.Application.Features.SystemHealth.Abstractions;

public interface ISystemHealthProvider
{
    Task<int> GetActiveUsersAsync();
    Task<int> GetDailyOperationsAsync();
    Task<int> GetCriticalErrorsAsync();
    Task<int> GetAverageResponseTimeAsync();
}